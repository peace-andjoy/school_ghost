import Emitter from '../libs/tinyemitter';

export default class GameInfo extends Emitter {
  renderGameScore(ctx, score) {
    ctx.fillStyle = '#fff8df';
    ctx.font = '20px Arial';
    ctx.fillText(`Score: ${score}`, 16, 32);
  }

  renderGameOver(ctx, score) {
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff8df';
    ctx.font = '28px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 24);
    ctx.font = '18px Arial';
    ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 16);
    ctx.textAlign = 'left';
  }
}
