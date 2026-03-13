import { ProgressStorage } from "../utils/ProgressStorage.js";
import { HangmanLogic } from "./HangmanLogic.js";
import { WordRepository } from "./WordRepository.js";

class EasyDifficultyStrategy {
  getMaxAttempts() {
    return 8;
  }

  getPreferredLevels() {
    return ["esencial"];
  }

  getTimeLimit() {
    return 180;
  }

  getLabel() {
    return "Facil";
  }
}

class NormalDifficultyStrategy {
  getMaxAttempts() {
    return 6;
  }

  getPreferredLevels() {
    return ["intermedio", "esencial"];
  }

  getTimeLimit() {
    return 240;
  }

  getLabel() {
    return "Normal";
  }
}

class HardDifficultyStrategy {
  getMaxAttempts() {
    return 5;
  }

  getPreferredLevels() {
    return ["avanzado", "intermedio"];
  }

  getTimeLimit() {
    return 300;
  }

  getLabel() {
    return "Dificil";
  }
}

const difficultyStrategies = {
  easy: new EasyDifficultyStrategy(),
  normal: new NormalDifficultyStrategy(),
  hard: new HardDifficultyStrategy(),
};

export class GameEngine {
  static instance;

  constructor(
    repository = new WordRepository(),
    storage = new ProgressStorage(),
  ) {
    if (GameEngine.instance) {
      return GameEngine.instance;
    }

    this.repository = repository;
    this.storage = storage;
    this.observers = new Set();
    this.progress = this.storage.load();
    this.selectedDifficulty = this.progress.settings.difficulty;
    this.selectedCategory = this.progress.settings.category;
    this.audioEnabled = this.progress.settings.audioEnabled;
    this.logic = null;
    this.roundDuration = 0;
    this.remainingSeconds = 0;
    this.timerId = null;
    GameEngine.instance = this;
  }

  // Singleton: expone un unico punto de acceso al estado global del juego.
  static getInstance(repository, storage) {
    if (!GameEngine.instance) {
      GameEngine.instance = new GameEngine(repository, storage);
    }

    return GameEngine.instance;
  }

  static resetInstance() {
    GameEngine.instance = undefined;
  }

  // Observer: la UI se suscribe para reaccionar a cada cambio sin acoplarse al motor.
  subscribe(observer) {
    this.observers.add(observer);
  }

  unsubscribe(observer) {
    this.observers.delete(observer);
  }

  notify(payload) {
    this.observers.forEach((observer) => observer(payload));
  }

  setDifficulty(difficulty) {
    this.selectedDifficulty = difficultyStrategies[difficulty]
      ? difficulty
      : "normal";
    this.saveSettings();
  }

  setCategory(category) {
    const validCategories = this.repository.getCategories();
    const isKnownCategory =
      category === "all" ||
      validCategories.some((item) => item.value === category);

    this.selectedCategory = isKnownCategory ? category : "all";
    this.saveSettings();
  }

  setAudioEnabled(enabled) {
    this.audioEnabled = Boolean(enabled);
    this.saveSettings();
  }

  saveSettings() {
    this.progress.settings = {
      difficulty: this.selectedDifficulty,
      category: this.selectedCategory,
      audioEnabled: this.audioEnabled,
    };
    this.storage.save(this.progress);
  }

  startNewGame(options = {}) {
    this.stopTimer();

    if (options.difficulty) {
      this.setDifficulty(options.difficulty);
    }

    if (options.category) {
      this.setCategory(options.category);
    }

    const strategy = difficultyStrategies[this.selectedDifficulty];
    const wordEntry = this.repository.getRandomWord({
      randomFn: options.randomFn,
      category: this.selectedCategory,
      preferredLevels: strategy.getPreferredLevels(),
    });

    this.logic = new HangmanLogic({
      wordEntry,
      maxAttempts: strategy.getMaxAttempts(wordEntry.word.length),
    });
    this.roundDuration = strategy.getTimeLimit();
    this.remainingSeconds = this.roundDuration;
    this.progress.gamesPlayed += 1;
    this.registerCategoryPlay(wordEntry.category);
    this.startTimer();
    this.saveSettings();

    this.notify({
      event: "gameStarted",
      feedback: "Nueva palabra cargada. Usa la pista y adivina.",
      type: "start",
      state: this.getState(),
    });

    return this.getState();
  }

  guessLetter(letter) {
    if (!this.logic) {
      this.startNewGame();
    }

    const result = this.logic.guess(letter);
    this.applyResultEffects(result);

    this.notify({
      event: "letterGuessed",
      feedback: result.message,
      type: result.type,
      state: this.getState(),
    });

    return result;
  }

  applyResultEffects(result) {
    if (result.type === "won") {
      this.stopTimer();
      this.progress.currentStreak += 1;
      this.progress.bestStreak = Math.max(
        this.progress.bestStreak,
        this.progress.currentStreak,
      );
      this.progress.totalWins += 1;
      this.progress.score += this.calculateRoundScore();
      this.registerCategoryWin(this.logic.wordEntry.category);
      this.storage.save(this.progress);
      return;
    }

    if (["lost", "timeout"].includes(result.type)) {
      this.stopTimer();
      this.progress.currentStreak = 0;
      this.progress.totalLosses += 1;
      this.storage.save(this.progress);
    }
  }

  calculateRoundScore() {
    const difficultyBonus = {
      easy: 40,
      normal: 70,
      hard: 100,
    };
    const remainingAttemptsBonus = this.logic.getRemainingAttempts() * 12;
    const timeBonus = this.remainingSeconds * 2;
    const streakBonus = this.progress.currentStreak * 15;

    return (
      difficultyBonus[this.selectedDifficulty] +
      remainingAttemptsBonus +
      timeBonus +
      streakBonus
    );
  }

  registerCategoryPlay(category) {
    this.progress.categoryProgress[category] = this.progress.categoryProgress[
      category
    ] ?? {
      played: 0,
      wins: 0,
    };
    this.progress.categoryProgress[category].played += 1;
  }

  registerCategoryWin(category) {
    this.progress.categoryProgress[category] = this.progress.categoryProgress[
      category
    ] ?? {
      played: 0,
      wins: 0,
    };
    this.progress.categoryProgress[category].wins += 1;
  }

  startTimer() {
    this.stopTimer();
    this.timerId = setInterval(() => {
      if (!this.logic || this.logic.isGameOver()) {
        this.stopTimer();
        return;
      }

      this.remainingSeconds = Math.max(this.remainingSeconds - 1, 0);

      if (this.remainingSeconds === 0) {
        const result = this.logic.timeout();
        this.applyResultEffects(result);
        this.notify({
          event: "timerExpired",
          feedback: result.message,
          type: result.type,
          state: this.getState(),
        });
        return;
      }

      this.notify({
        event: "timerTick",
        feedback: "El reloj sigue corriendo.",
        type: "tick",
        state: this.getState(),
      });
    }, 1000);
  }

  stopTimer() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  getState() {
    if (!this.logic) {
      return {
        clue: "",
        word: "",
        maskedWord: "",
        status: "idle",
        maxAttempts: 0,
        remainingAttempts: 0,
        correctLetters: [],
        incorrectLetters: [],
        usedLetters: [],
        timer: {
          remainingSeconds: 0,
          totalSeconds: 0,
        },
        score: this.progress.score,
        currentStreak: this.progress.currentStreak,
        bestStreak: this.progress.bestStreak,
        totalWins: this.progress.totalWins,
        totalLosses: this.progress.totalLosses,
        gamesPlayed: this.progress.gamesPlayed,
        audioEnabled: this.audioEnabled,
        selectedCategory: this.selectedCategory,
        categoryOptions: [
          { value: "all", label: "Todas las categorias" },
          ...this.repository.getCategories(),
        ],
        categoryProgress: this.progress.categoryProgress,
        difficulty: this.selectedDifficulty,
        difficultyLabel:
          difficultyStrategies[this.selectedDifficulty].getLabel(),
      };
    }

    return {
      ...this.logic.getState(),
      timer: {
        remainingSeconds: this.remainingSeconds,
        totalSeconds: this.roundDuration,
      },
      score: this.progress.score,
      currentStreak: this.progress.currentStreak,
      bestStreak: this.progress.bestStreak,
      totalWins: this.progress.totalWins,
      totalLosses: this.progress.totalLosses,
      gamesPlayed: this.progress.gamesPlayed,
      audioEnabled: this.audioEnabled,
      selectedCategory: this.selectedCategory,
      categoryOptions: [
        { value: "all", label: "Todas las categorias" },
        ...this.repository.getCategories(),
      ],
      categoryProgress: this.progress.categoryProgress,
      difficulty: this.selectedDifficulty,
      difficultyLabel: difficultyStrategies[this.selectedDifficulty].getLabel(),
    };
  }
}
