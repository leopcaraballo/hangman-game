import { AudioManager } from "./AudioManager.js";
import { CluePanel } from "./CluePanel.js";
import { HangmanCanvas } from "./HangmanCanvas.js";
import { KeyboardComponent } from "./KeyboardComponent.js";

export class GameView {
  constructor() {
    this.wordDisplay = document.querySelector("#word-display");
    this.statusTitle = document.querySelector("#game-status-title");
    this.resultOverlay = document.querySelector("#result-overlay");
    this.resultTitle = document.querySelector("#result-title");
    this.resultMessage = document.querySelector("#result-message");
    this.restartButton = document.querySelector("#restart-button");
    this.playAgainButton = document.querySelector("#play-again-button");
    this.difficultySelect = document.querySelector("#difficulty-select");
    this.categorySelect = document.querySelector("#category-select");
    this.audioButton = document.querySelector("#audio-toggle-button");
    this.bestStreakElement = document.querySelector("#best-streak");
    this.totalWinsElement = document.querySelector("#total-wins");
    this.totalLossesElement = document.querySelector("#total-losses");
    this.bodyElement = document.body;
    this.audioManager = new AudioManager();
    this.lastMaskedWord = "";
    this.lastCanvasAttempts = -1;
    this.lastStatus = "";
    this.lastFeedback = "";
    this.lastFeedbackType = "";

    this.cluePanel = new CluePanel({
      clueElement: document.querySelector("#clue-text"),
      wrongLettersElement: document.querySelector("#wrong-letters"),
      remainingAttemptsElement: document.querySelector("#remaining-attempts"),
      difficultyElement: document.querySelector("#difficulty-label"),
      feedbackElement: document.querySelector("#feedback-chip"),
      timerElement: document.querySelector("#timer-display"),
      streakElement: document.querySelector("#streak-display"),
      scoreElement: document.querySelector("#score-display"),
      categoryElement: document.querySelector("#category-label"),
      levelElement: document.querySelector("#level-label"),
      progressElement: document.querySelector("#progress-summary"),
    });

    this.canvas = new HangmanCanvas(document.querySelector("#hangman-canvas"));
    this.keyboard = new KeyboardComponent(
      document.querySelector("#keyboard"),
      (letter) => {
        this.letterHandler?.(letter);
      },
    );
  }

  bindControls({
    onLetterSelected,
    onRestart,
    onDifficultyChange,
    onCategoryChange,
    onAudioToggle,
  }) {
    this.letterHandler = onLetterSelected;
    this.restartButton.addEventListener("click", onRestart);
    this.playAgainButton.addEventListener("click", onRestart);
    this.difficultySelect.addEventListener("change", (event) =>
      onDifficultyChange(event.target.value),
    );
    this.categorySelect.addEventListener("change", (event) =>
      onCategoryChange(event.target.value),
    );
    this.audioButton.addEventListener("click", onAudioToggle);
  }

  bindPhysicalKeyboard(handler) {
    document.addEventListener("keydown", (event) => handler(event.key));
  }

  render(state, feedback = "", type = "") {
    this.syncSelectors(state);
    this.renderWord(state.maskedWord);
    this.renderStatus(state.status);
    this.renderCluePanel(state, feedback, type);
    this.renderCanvas(state.incorrectLetters.length);
    this.keyboard.render(state);
    this.renderPersistentStats(state);
    this.applyVisualState(type, state);
    this.playAudio(type, state);
    this.toggleResultOverlay(state);
  }

  syncSelectors(state) {
    this.renderCategoryOptions(state.categoryOptions, state.selectedCategory);
    this.difficultySelect.value = state.difficulty;
    this.audioManager.setEnabled(state.audioEnabled);
    this.audioButton.textContent = state.audioEnabled
      ? "Audio activado"
      : "Audio desactivado";
    this.audioButton.dataset.enabled = String(state.audioEnabled);
  }

  renderCategoryOptions(options, selectedValue) {
    const currentValues = [...this.categorySelect.options]
      .map((option) => option.value)
      .join("|");
    const nextValues = options.map((option) => option.value).join("|");

    if (currentValues !== nextValues) {
      this.categorySelect.innerHTML = "";
      options.forEach((option) => {
        const element = document.createElement("option");
        element.value = option.value;
        element.textContent = option.label;
        this.categorySelect.append(element);
      });
    }

    this.categorySelect.value = selectedValue;
  }

  renderPersistentStats(state) {
    this.bestStreakElement.textContent = String(state.bestStreak);
    this.totalWinsElement.textContent = String(state.totalWins);
    this.totalLossesElement.textContent = String(state.totalLosses);
  }

  applyVisualState(type, state) {
    this.bodyElement.dataset.feedback = type;
    this.wordDisplay.classList.remove("pulse-success", "pulse-danger");

    if (["correct", "won"].includes(type)) {
      this.wordDisplay.classList.add("pulse-success");
    }

    if (["incorrect", "lost", "timeout"].includes(type)) {
      this.wordDisplay.classList.add("pulse-danger");
    }

    if (state.timer.remainingSeconds <= 10 && state.status === "playing") {
      this.bodyElement.dataset.urgent = "true";
      return;
    }

    this.bodyElement.dataset.urgent = "false";
  }

  playAudio(type, state) {
    if (!type) {
      return;
    }

    if (type === "tick" && state.timer.remainingSeconds > 10) {
      return;
    }

    this.audioManager.play(type);
  }

  renderStatus(status) {
    if (status === this.lastStatus) {
      return;
    }

    this.lastStatus = status;
    this.statusTitle.textContent = this.resolveTitle(status);
  }

  renderCluePanel(state, feedback, type) {
    const nextFeedback = type === "tick" ? this.lastFeedback : feedback;
    const nextType = type === "tick" ? this.lastFeedbackType : type;

    if (type !== "tick") {
      this.lastFeedback = feedback;
      this.lastFeedbackType = type;
    }

    this.cluePanel.render(state, nextFeedback, nextType);
  }

  renderCanvas(incorrectAttempts) {
    if (incorrectAttempts === this.lastCanvasAttempts) {
      return;
    }

    this.lastCanvasAttempts = incorrectAttempts;
    this.canvas.render(incorrectAttempts);
  }

  renderWord(maskedWord) {
    if (maskedWord === this.lastMaskedWord) {
      return;
    }

    this.lastMaskedWord = maskedWord;
    this.wordDisplay.innerHTML = "";

    maskedWord.split(" ").forEach((letter) => {
      const slot = document.createElement("span");
      slot.className = "letter-slot";
      slot.textContent = letter === "_" ? "" : letter;
      this.wordDisplay.append(slot);
    });
  }

  resolveTitle(status) {
    switch (status) {
      case "won":
        return "Ganaste";
      case "lost":
        return "Fin del juego";
      default:
        return "Nuevo reto";
    }
  }

  toggleResultOverlay(state) {
    if (state.status === "won") {
      this.resultOverlay.classList.remove("hidden");
      this.resultTitle.textContent = "Excelente trabajo";
      this.resultMessage.textContent = `Descubriste ${state.word}, sumaste ${state.score} puntos y llevas una racha de ${state.currentStreak}.`;
      return;
    }

    if (state.status === "lost") {
      this.resultOverlay.classList.remove("hidden");
      this.resultTitle.textContent = "Intentemos de nuevo";
      this.resultMessage.textContent = `La palabra correcta era ${state.word}. Tu mejor racha actual es ${state.bestStreak}.`;
      return;
    }

    this.resultOverlay.classList.add("hidden");
  }
}
