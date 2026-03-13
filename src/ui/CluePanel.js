export class CluePanel {
  constructor({
    clueElement,
    wrongLettersElement,
    remainingAttemptsElement,
    difficultyElement,
    feedbackElement,
    timerElement,
    streakElement,
    scoreElement,
    categoryElement,
    levelElement,
    progressElement,
  }) {
    this.clueElement = clueElement;
    this.wrongLettersElement = wrongLettersElement;
    this.remainingAttemptsElement = remainingAttemptsElement;
    this.difficultyElement = difficultyElement;
    this.feedbackElement = feedbackElement;
    this.timerElement = timerElement;
    this.streakElement = streakElement;
    this.scoreElement = scoreElement;
    this.categoryElement = categoryElement;
    this.levelElement = levelElement;
    this.progressElement = progressElement;
  }

  render(state, feedback, type = "") {
    this.clueElement.textContent = state.clue || "La pista aparecera aqui.";
    this.remainingAttemptsElement.textContent = String(state.remainingAttempts);
    this.difficultyElement.textContent = state.difficultyLabel;
    this.timerElement.textContent = this.formatTime(
      state.timer.remainingSeconds,
    );
    this.streakElement.textContent = String(state.currentStreak);
    this.scoreElement.textContent = String(state.score);
    this.categoryElement.textContent =
      state.categoryLabel || "Todas las categorias";
    this.levelElement.textContent = state.level
      ? this.capitalize(state.level)
      : "-";
    this.wrongLettersElement.textContent =
      state.incorrectLetters.length > 0
        ? state.incorrectLetters.join(", ")
        : "Ninguna";
    this.progressElement.textContent = this.getProgressText(state);
    this.feedbackElement.textContent = feedback;
    this.feedbackElement.dataset.tone = type;
  }

  formatTime(seconds) {
    const safeSeconds = Math.max(seconds ?? 0, 0);
    const minutes = String(Math.floor(safeSeconds / 60)).padStart(2, "0");
    const remainder = String(safeSeconds % 60).padStart(2, "0");
    return `${minutes}:${remainder}`;
  }

  capitalize(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  getProgressText(state) {
    const categoryKey = state.category ?? state.selectedCategory;
    const progress = state.categoryProgress?.[categoryKey];

    if (!progress) {
      return `Victorias ${state.totalWins} de ${state.gamesPlayed} partidas.`;
    }

    return `${progress.wins} victorias en ${progress.played} rondas de esta categoria.`;
  }
}
