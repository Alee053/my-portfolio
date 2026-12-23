import turns from './turns.json';
import type { DrawDemo } from './index';

// Positions and destinations from a logged depth-three benchmark game.
// Each record is a board before a move. The final record shows its outcome.
export const tiles: DrawDemo = (ctx, progress) => {
    const step = Math.min(turns.length - 1, progress * turns.length);
    const turn = turns[Math.floor(step)];
    const slide = Math.min(1, (step % 1) * 1.9);
    const mix = slide * slide * (3 - 2 * slide);
    const label = turn.direction ?? '2048';
    const x = (n: number) => 47 + (n % 4) * 76;
    const y = (n: number) => 20 + Math.floor(n / 4) * 76;

    const panel = ctx.createLinearGradient(0, 0, 320, 340);
    panel.addColorStop(0, '#33485d');
    panel.addColorStop(1, '#111c2c');
    ctx.fillStyle = panel;
    ctx.beginPath();
    ctx.roundRect(37, 10, 318, 318, 22);
    ctx.fill();
    for (let i = 0; i < 16; i++) {
        ctx.fillStyle = '#0b1320';
        ctx.beginPath();
        ctx.roundRect(x(i), y(i), 70, 70, 12);
        ctx.fill();
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    turn.board.forEach((value, i) => {
        if (!value) return;
        const dest = turn.to?.[i] ?? i;
        const left = x(i) + (x(dest) - x(i)) * mix;
        const top = y(i) + (y(dest) - y(i)) * mix;
        const brightness = 20 + 4.9 * Math.log2(value);
        const face = ctx.createLinearGradient(0, top, 0, top + 70);
        face.addColorStop(0, value === 2048 ? '#fff5aa' : `hsl(208 46% ${brightness + 10}%)`);
        face.addColorStop(1, value === 2048 ? '#ffb04b' : `hsl(215 48% ${brightness - 4}%)`);
        ctx.fillStyle = face;
        ctx.beginPath();
        ctx.roundRect(left, top, 70, 68, 12);
        ctx.fill();
        ctx.fillStyle = value >= 128 ? '#08172a' : '#f8fcff';
        ctx.font = `bold ${value > 999 ? 24 : value > 99 ? 28 : 33}px Onest, sans-serif`;
        ctx.fillText(String(value), left + 35, top + 35);
    });

    ctx.fillStyle = '#91adcd';
    ctx.font = '500 18px Onest, sans-serif';
    ctx.fillText('Move ' + (turn.direction ? turn.move : turn.move - 1), 468, 105);
    ctx.fillStyle = '#f5f8ff';
    ctx.font = '600 40px Onest, sans-serif';
    ctx.fillText(label.charAt(0).toUpperCase() + label.slice(1), 468, 159);
    ctx.font = '44px sans-serif';
    ctx.fillText(
        ({ up: '↑', down: '↓', left: '←', right: '→' } as Record<string, string>)[label] ??
            '✓',
        468,
        221
    );
    return turn.direction ? `Move ${turn.move}, ${turn.direction}` : 'Reached 2048';
};
