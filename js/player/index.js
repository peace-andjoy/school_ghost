import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';
import Bullet from './bullet';

export default class Player {
  constructor() {
    this.width = 44;
    this.height = 64;
    this.x = (SCREEN_WIDTH - this.width) / 2;
    this.y = SCREEN_HEIGHT - this.height - 48;
    this.bullets = [];
  }

  shoot() {
    const bullet = new Bullet();
    bullet.init(this.x + this.width / 2 - 4, this.y, 10);
    this.bullets.push(bullet);
  }

  update() {
    this.bullets.forEach((bullet) => bullet.update());
    this.bullets = this.bullets.filter((bullet) => bullet.visible);
  }

  render(ctx) {
    ctx.fillStyle = '#6aa7e8';
    ctx.fillRect(this.x, this.y, this.width, this.height);
    this.bullets.forEach((bullet) => bullet.render(ctx));
  }
}
