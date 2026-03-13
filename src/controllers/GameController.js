import { GameEngine } from "../core/GameEngine.js";
import { WordRepository } from "../core/WordRepository.js";
import { Validator } from "../utils/Validator.js";
import { GameView } from "../ui/GameView.js";

export class GameController {
  constructor() {
    this.repository = new WordRepository();
    this.engine = GameEngine.getInstance(this.repository);
    this.view = new GameView();
  }

  init() {
    this.engine.subscribe((payload) => {
      this.view.render(payload.state, payload.feedback, payload.type);
    });

    this.view.bindControls({
      onLetterSelected: (letter) => this.handleLetter(letter),
      onRestart: () => this.restartGame(),
      onDifficultyChange: (difficulty) => this.changeDifficulty(difficulty),
      onCategoryChange: (category) => this.changeCategory(category),
      onAudioToggle: () => this.toggleAudio(),
    });

    this.view.bindPhysicalKeyboard((key) => this.handleLetter(key));
    this.restartGame();
  }

  handleLetter(letter) {
    const validation = Validator.validateLetter(letter);

    if (!validation.isValid) {
      return;
    }

    this.engine.guessLetter(validation.value);
  }

  restartGame() {
    this.engine.startNewGame({
      difficulty: this.view.difficultySelect.value,
      category: this.view.categorySelect.value,
    });
  }

  changeDifficulty(difficulty) {
    this.engine.startNewGame({ difficulty });
  }

  changeCategory(category) {
    this.engine.startNewGame({ category });
  }

  toggleAudio() {
    this.engine.setAudioEnabled(!this.engine.getState().audioEnabled);
    this.view.render(
      this.engine.getState(),
      "Preferencias de audio actualizadas.",
      "start",
    );
  }
}
