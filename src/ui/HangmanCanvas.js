export class HangmanCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
  }

  render(incorrectAttempts) {
    const ctx = this.context;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1f2933";

    const drawSteps = [
      () => {
        ctx.beginPath();
        ctx.moveTo(30, 230);
        ctx.lineTo(200, 230);
        ctx.stroke();
      },
      () => {
        ctx.beginPath();
        ctx.moveTo(70, 230);
        ctx.lineTo(70, 24);
        ctx.lineTo(190, 24);
        ctx.lineTo(190, 50);
        ctx.stroke();
      },
      () => {
        ctx.beginPath();
        ctx.arc(190, 76, 26, 0, Math.PI * 2);
        ctx.stroke();
      },
      () => {
        ctx.beginPath();
        ctx.moveTo(190, 102);
        ctx.lineTo(190, 160);
        ctx.stroke();
      },
      () => {
        ctx.beginPath();
        ctx.moveTo(190, 118);
        ctx.lineTo(160, 140);
        ctx.moveTo(190, 118);
        ctx.lineTo(220, 140);
        ctx.stroke();
      },
      () => {
        ctx.beginPath();
        ctx.moveTo(190, 160);
        ctx.lineTo(168, 198);
        ctx.moveTo(190, 160);
        ctx.lineTo(212, 198);
        ctx.stroke();
      },
      () => {
        ctx.fillStyle = "#ff7a59";
        ctx.beginPath();
        ctx.arc(180, 70, 4, 0, Math.PI * 2);
        ctx.arc(200, 70, 4, 0, Math.PI * 2);
        ctx.fill();
      },
      () => {
        ctx.beginPath();
        ctx.strokeStyle = "#d64045";
        ctx.arc(190, 88, 10, 0.15 * Math.PI, 0.85 * Math.PI, false);
        ctx.stroke();
      },
    ];

    drawSteps.slice(0, incorrectAttempts).forEach((draw) => draw());
  }
}
