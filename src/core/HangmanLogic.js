import { Validator } from "../utils/Validator.js";

export class HangmanLogic {
  constructor({ wordEntry, maxAttempts }) {
    this.reset(wordEntry, maxAttempts);
  }

  reset(wordEntry, maxAttempts) {
    if (!wordEntry?.word || !wordEntry?.clue) {
      throw new Error("Se requiere una palabra valida para iniciar el juego.");
    }

    this.wordEntry = wordEntry;
    this.maxAttempts = maxAttempts;
    this.correctLetters = new Set();
    this.incorrectLetters = new Set();
    this.status = "playing";
  }

  guess(letter) {
    if (this.isGameOver()) {
      return this.buildResult("blocked", "La partida ya termino.");
    }

    const validation = Validator.validateLetter(letter);

    if (!validation.isValid) {
      return this.buildResult("invalid", validation.reason);
    }

    const normalizedLetter = validation.value;

    if (
      this.correctLetters.has(normalizedLetter) ||
      this.incorrectLetters.has(normalizedLetter)
    ) {
      return this.buildResult("repeated", "Esa letra ya fue utilizada.");
    }

    if (this.wordEntry.word.includes(normalizedLetter)) {
      this.correctLetters.add(normalizedLetter);

      if (this.isWon()) {
        this.status = "won";
        return this.buildResult("won", "Excelente. Descubriste la palabra.");
      }

      return this.buildResult("correct", "Bien. La letra esta en la palabra.");
    }

    this.incorrectLetters.add(normalizedLetter);

    if (this.isLost()) {
      this.status = "lost";
      return this.buildResult("lost", "Se agotaron los intentos.");
    }

    return this.buildResult("incorrect", "La letra no esta en la palabra.");
  }

  isWon() {
    return [...new Set(this.wordEntry.word.split(""))].every((letter) =>
      this.correctLetters.has(letter),
    );
  }

  isLost() {
    return this.incorrectLetters.size >= this.maxAttempts;
  }

  isGameOver() {
    return this.status === "won" || this.status === "lost";
  }

  getRemainingAttempts() {
    return Math.max(this.maxAttempts - this.incorrectLetters.size, 0);
  }

  getMaskedWord() {
    return this.wordEntry.word
      .split("")
      .map((letter) => (this.correctLetters.has(letter) ? letter : "_"))
      .join(" ");
  }

  getState() {
    return {
      clue: this.wordEntry.clue,
      word: this.wordEntry.word,
      category: this.wordEntry.category,
      categoryLabel: this.wordEntry.categoryLabel,
      level: this.wordEntry.level,
      maskedWord: this.getMaskedWord(),
      status: this.status,
      maxAttempts: this.maxAttempts,
      remainingAttempts: this.getRemainingAttempts(),
      correctLetters: [...this.correctLetters],
      incorrectLetters: [...this.incorrectLetters],
      usedLetters: [...this.correctLetters, ...this.incorrectLetters],
    };
  }

  timeout() {
    if (this.isGameOver()) {
      return this.buildResult("blocked", "La partida ya termino.");
    }

    this.status = "lost";
    return this.buildResult("timeout", "El tiempo se termino.");
  }

  buildResult(type, message) {
    return {
      type,
      message,
      state: this.getState(),
    };
  }
}
