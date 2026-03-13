const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");

export class KeyboardComponent {
  constructor(container, onLetterSelected) {
    this.container = container;
    this.onLetterSelected = onLetterSelected;
    this.lastSignature = "";
  }

  render(state) {
    const signature = JSON.stringify({
      status: state.status,
      correctLetters: state.correctLetters,
      incorrectLetters: state.incorrectLetters,
    });

    if (signature === this.lastSignature) {
      return;
    }

    this.lastSignature = signature;
    this.container.innerHTML = "";

    LETTERS.forEach((letter) => {
      const button = document.createElement("button");
      const isCorrect = state.correctLetters.includes(letter);
      const isWrong = state.incorrectLetters.includes(letter);

      button.type = "button";
      button.className =
        `key-button ${isCorrect ? "correct" : ""} ${isWrong ? "wrong" : ""}`.trim();
      button.textContent = letter;
      button.disabled = state.status !== "playing" || isCorrect || isWrong;
      button.addEventListener("click", () => this.onLetterSelected(letter));
      this.container.append(button);
    });
  }
}
