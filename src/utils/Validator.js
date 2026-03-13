export class Validator {
  static normalizeText(text) {
    return String(text ?? "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z]/g, "");
  }

  static validateLetter(letter) {
    const normalizedLetter = this.normalizeText(letter);

    if (normalizedLetter.length !== 1) {
      return {
        isValid: false,
        value: "",
        reason: "Ingresa una sola letra valida.",
      };
    }

    return { isValid: true, value: normalizedLetter, reason: "" };
  }

  static validateWordEntry(entry) {
    const normalizedWord = this.normalizeText(entry?.word);
    const clue = String(entry?.clue ?? "").trim();
    const category = this.normalizeText(entry?.category);
    const categoryLabel = String(entry?.categoryLabel ?? "").trim();
    const level = this.normalizeText(entry?.level);
    const isWordValid =
      normalizedWord.length > 0 && /^[a-z]+$/.test(normalizedWord);
    const isClueValid = clue.length > 0;
    const isCategoryValid = category.length > 0;
    const isCategoryLabelValid = categoryLabel.length > 0;
    const isLevelValid = ["esencial", "intermedio", "avanzado"].includes(level);

    return {
      isValid:
        isWordValid &&
        isClueValid &&
        isCategoryValid &&
        isCategoryLabelValid &&
        isLevelValid,
      word: normalizedWord,
      clue,
      category,
      categoryLabel,
      level,
      reason: !isWordValid
        ? "La palabra contiene caracteres invalidos."
        : !isClueValid
          ? "La pista es obligatoria."
          : !isCategoryValid || !isCategoryLabelValid
            ? "La categoria pedagogica es obligatoria."
            : !isLevelValid
              ? "El nivel pedagogico es invalido."
              : "",
    };
  }
}
