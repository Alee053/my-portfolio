import samples from './lap.json';
import type { DrawDemo } from './index';

// Track 100, straight-line policy. Rows are seconds, x, y and km/h.
// Interpolate by simulated time, including the shorter final interval.
export const lap: DrawDemo = (ctx, progress) => {
    const time = progress * samples[samples.length - 1][0];
    const index = Math.max(
        1,
        samples.findIndex(([t]) => t >= time)
    );
    const a = samples[index - 1];
    const b = samples[index];
    const ratio = Math.max(0, (time - a[0]) / (b[0] - a[0]));
    const at = (i: number) => a[i] + (b[i] - a[i]) * ratio;
    const x = (v: number) => 155 + v * 0.91;
    const y = (v: number) => 126 - v * 0.91;
    const speed = Math.round(at(3));

    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const [, px, py] of samples) ctx.lineTo(x(px), y(py));
    ctx.closePath();
    ctx.strokeStyle = '#828ea2';
    ctx.lineWidth = 15;
    ctx.stroke();
    ctx.strokeStyle = '#202b3b';
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < index; i++) ctx.lineTo(x(samples[i][1]), y(samples[i][2]));
    ctx.lineTo(x(at(1)), y(at(2)));
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#f55947';
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#ff5142';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(x(at(1)), y(at(2)), 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#b1bccd';
    ctx.font = '500 20px Onest, sans-serif';
    ctx.fillText('Track 100', 411, 80);
    ctx.fillStyle = '#fff';
    ctx.font = '600 54px Onest, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(String(speed), 510, 153);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#b1bccd';
    ctx.font = '500 19px Onest, sans-serif';
    ctx.fillText('km/h', 519, 151);
    ctx.font = '500 22px monospace';
    ctx.fillText(time.toFixed(2) + ' s', 411, 202);
    const graph = (active: boolean) => {
        ctx.beginPath();
        for (const [t, , , v] of samples) {
            if (active && t > time) break;
            ctx.lineTo(38 + t * 12.35, 316 - v * 0.38);
        }
        ctx.lineWidth = 3;
        ctx.strokeStyle = active ? '#ff7665' : '#566475';
        ctx.stroke();
    };
    graph(false);
    graph(true);
    return `${time.toFixed(2)} seconds, ${speed} kilometers per hour`;
};
