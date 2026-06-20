export default class Bullet {
  constructor() {
    this.visible = false;
    this.x = 0;
    this.y = 0;
    this.width = 8;
    this.height = 16;
  }

  init(x, y, speed = 10) {
    this.x = x;
    this.y = y;
    this.speed = speed;
    this.visible = true;
  }

  update() {
    this.y -= this.speed;
    if (this.y + this.height < 0) {
      this.visible = false;
    }
  }

  render(ctx) {
    if (!this.visible) return;
    ctx.fillStyle = '#e7b95a';
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }
}
