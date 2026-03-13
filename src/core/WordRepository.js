import { emotionalIntelligenceWords } from "../data/words.js";
import { RandomWordSelector } from "../utils/RandomWordSelector.js";
import { Validator } from "../utils/Validator.js";

export class WordRepository {
  constructor(words = emotionalIntelligenceWords) {
    this.words = words.map((entry) => WordRepository.createWordEntry(entry));
  }

  // Factory: centraliza la construccion de palabras validas con pista.
  static createWordEntry(entry) {
    const validation = Validator.validateWordEntry(entry);

    if (!validation.isValid) {
      throw new Error(validation.reason);
    }

    return Object.freeze({
      word: validation.word,
      clue: validation.clue,
      category: validation.category,
      categoryLabel: validation.categoryLabel,
      level: validation.level,
    });
  }

  getAllWords() {
    return [...this.words];
  }

  getCategories() {
    return this.words.reduce((categories, entry) => {
      if (!categories.some((item) => item.value === entry.category)) {
        categories.push({ value: entry.category, label: entry.categoryLabel });
      }

      return categories;
    }, []);
  }

  getRandomWord(options = {}) {
    const { randomFn, category = "all", preferredLevels = [] } = options;
    const categoryFiltered =
      category === "all"
        ? this.words
        : this.words.filter((entry) => entry.category === category);

    let source = categoryFiltered;

    if (preferredLevels.length > 0) {
      const prioritizedGroup = preferredLevels
        .map((level) =>
          categoryFiltered.filter((entry) => entry.level === level),
        )
        .find((entries) => entries.length > 0);

      source = prioritizedGroup ?? categoryFiltered;
    }

    return RandomWordSelector.select(source, randomFn);
  }
}
