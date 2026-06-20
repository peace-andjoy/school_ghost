import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';

export default class BackGround {
  render(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, SCREEN_HEIGHT);
    g.addColorStop(0, '#17231f');
    g.addColorStop(0.5, '#2a3034');
    g.addColorStop(1, '#15171b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
  }
}
