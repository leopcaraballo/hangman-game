import { describe, expect, it } from "vitest";

import { GameEngine } from "../core/GameEngine.js";
import { HangmanLogic } from "../core/HangmanLogic.js";
import { WordRepository } from "../core/WordRepository.js";
import { emotionalIntelligenceWords } from "../data/words.js";
import { ProgressStorage } from "../utils/ProgressStorage.js";
import { RandomWordSelector } from "../utils/RandomWordSelector.js";
import { Validator } from "../utils/Validator.js";

const sampleWord = {
  word: "enojo",
  clue: "Emocion intensa ante una injusticia",
  category: "emociones",
  categoryLabel: "Emociones y regulacion",
  level: "esencial",
};

describe("RandomWordSelector", () => {
  it("selecciona un elemento aleatorio del arreglo", () => {
    const items = ["a", "b", "c"];
    const selected = RandomWordSelector.select(items, () => 0.99);

    expect(selected).toBe("c");
  });
});

describe("Validator", () => {
  it("valida una letra unica", () => {
    expect(Validator.validateLetter("a")).toEqual({
      isValid: true,
      value: "a",
      reason: "",
    });
  });

  it("rechaza entradas invalidas", () => {
    expect(Validator.validateLetter("ab").isValid).toBe(false);
    expect(Validator.validateLetter("1").isValid).toBe(false);
  });

  it("valida que el dataset no tenga palabras invalidas", () => {
    const results = emotionalIntelligenceWords.map(
      (entry) => Validator.validateWordEntry(entry).isValid,
    );

    expect(results.every(Boolean)).toBe(true);
  });

  it("valida que todas las palabras tengan categoria y nivel", () => {
    expect(
      emotionalIntelligenceWords.every(
        (entry) => entry.category && entry.categoryLabel && entry.level,
      ),
    ).toBe(true);
  });
});

describe("HangmanLogic", () => {
  it("detecta victoria cuando se descubren todas las letras", () => {
    const game = new HangmanLogic({ wordEntry: sampleWord, maxAttempts: 6 });

    ["e", "n", "o", "j"].forEach((letter) => game.guess(letter));

    expect(game.getState().status).toBe("won");
  });

  it("detecta derrota al alcanzar el maximo de intentos", () => {
    const game = new HangmanLogic({ wordEntry: sampleWord, maxAttempts: 3 });

    ["a", "b", "c"].forEach((letter) => game.guess(letter));

    expect(game.getState().status).toBe("lost");
  });

  it("cuenta intentos incorrectos sin duplicar letras repetidas", () => {
    const game = new HangmanLogic({ wordEntry: sampleWord, maxAttempts: 6 });

    game.guess("x");
    game.guess("x");
    game.guess("y");

    expect(game.getState().incorrectLetters).toEqual(["x", "y"]);
    expect(game.getRemainingAttempts()).toBe(4);
  });

  it("pierde por tiempo agotado", () => {
    const game = new HangmanLogic({ wordEntry: sampleWord, maxAttempts: 6 });
    game.timeout();

    expect(game.getState().status).toBe("lost");
  });
});

describe("GameEngine", () => {
  it("reinicia el estado completamente al iniciar una nueva partida", () => {
    const words = [
      {
        word: "enojo",
        clue: "Primera palabra",
        category: "emociones",
        categoryLabel: "Emociones y regulacion",
        level: "esencial",
      },
      {
        word: "miedo",
        clue: "Segunda palabra",
        category: "emociones",
        categoryLabel: "Emociones y regulacion",
        level: "esencial",
      },
    ];

    class StubRepository {
      constructor(entries) {
        this.entries = entries;
        this.index = 0;
      }

      getRandomWord() {
        const item = this.entries[this.index % this.entries.length];
        this.index += 1;
        return item;
      }

      getCategories() {
        return [{ value: "emociones", label: "Emociones y regulacion" }];
      }
    }

    GameEngine.resetInstance();
    const engine = GameEngine.getInstance(
      new StubRepository(words),
      new ProgressStorage("test-reset"),
    );

    engine.startNewGame({ difficulty: "normal" });
    engine.guessLetter("x");
    engine.guessLetter("e");

    const dirtyState = engine.getState();
    expect(dirtyState.usedLetters.length).toBe(2);

    engine.startNewGame({ difficulty: "hard" });
    const cleanState = engine.getState();
    engine.stopTimer();

    expect(cleanState.word).toBe("miedo");
    expect(cleanState.usedLetters).toEqual([]);
    expect(cleanState.incorrectLetters).toEqual([]);
    expect(cleanState.correctLetters).toEqual([]);
    expect(cleanState.remainingAttempts).toBe(5);
  });

  it("acumula puntaje y racha al ganar", () => {
    const words = [
      {
        word: "sol",
        clue: "Luz",
        category: "emociones",
        categoryLabel: "Emociones y regulacion",
        level: "esencial",
      },
    ];

    class StubRepository {
      constructor(entries) {
        this.entries = entries;
      }

      getRandomWord() {
        return this.entries[0];
      }

      getCategories() {
        return [{ value: "emociones", label: "Emociones y regulacion" }];
      }
    }

    GameEngine.resetInstance();
    const engine = GameEngine.getInstance(
      new StubRepository(words),
      new ProgressStorage("test-score"),
    );

    engine.startNewGame({ difficulty: "normal", category: "emociones" });
    ["s", "o", "l"].forEach((letter) => engine.guessLetter(letter));
    const state = engine.getState();
    engine.stopTimer();

    expect(state.status).toBe("won");
    expect(state.currentStreak).toBe(1);
    expect(state.score).toBeGreaterThan(0);
  });

  it("filtra por categoria seleccionada", () => {
    const words = [
      {
        word: "sol",
        clue: "Luz",
        category: "emociones",
        categoryLabel: "Emociones y regulacion",
        level: "esencial",
      },
      {
        word: "mente",
        clue: "Pensamiento",
        category: "autoconocimiento",
        categoryLabel: "Autoconocimiento",
        level: "intermedio",
      },
    ];

    class StubRepository {
      constructor(entries) {
        this.entries = entries;
      }

      getRandomWord({ category }) {
        return this.entries.find(
          (entry) => category === "all" || entry.category === category,
        );
      }

      getCategories() {
        return [
          { value: "emociones", label: "Emociones y regulacion" },
          { value: "autoconocimiento", label: "Autoconocimiento" },
        ];
      }
    }

    GameEngine.resetInstance();
    const engine = GameEngine.getInstance(
      new StubRepository(words),
      new ProgressStorage("test-category"),
    );

    engine.startNewGame({ category: "autoconocimiento" });
    const state = engine.getState();
    engine.stopTimer();

    expect(state.category).toBe("autoconocimiento");
    expect(state.word).toBe("mente");
  });

  it("usa el nivel pedagogico segun la dificultad seleccionada", () => {
    const words = [
      {
        word: "calma",
        clue: "Serenidad",
        category: "emociones",
        categoryLabel: "Emociones y regulacion",
        level: "esencial",
      },
      {
        word: "analisis",
        clue: "Evaluacion interna",
        category: "emociones",
        categoryLabel: "Emociones y regulacion",
        level: "intermedio",
      },
      {
        word: "resentimiento",
        clue: "Emocion compleja",
        category: "emociones",
        categoryLabel: "Emociones y regulacion",
        level: "avanzado",
      },
    ];

    GameEngine.resetInstance();
    const engine = GameEngine.getInstance(
      new WordRepository(words),
      new ProgressStorage("test-difficulty-levels"),
    );

    engine.startNewGame({
      difficulty: "easy",
      category: "emociones",
      randomFn: () => 0,
    });
    let state = engine.getState();
    expect(state.level).toBe("esencial");
    expect(state.timer.totalSeconds).toBe(180);

    engine.startNewGame({
      difficulty: "normal",
      category: "emociones",
      randomFn: () => 0,
    });
    state = engine.getState();
    expect(state.level).toBe("intermedio");
    expect(state.timer.totalSeconds).toBe(180);

    engine.startNewGame({
      difficulty: "hard",
      category: "emociones",
      randomFn: () => 0,
    });
    state = engine.getState();
    expect(state.level).toBe("avanzado");
    expect(state.timer.totalSeconds).toBe(180);
    engine.stopTimer();
  });
});
