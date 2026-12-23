import type { DrawDemo } from './index';

// Longitudinal section of the illustrated transmission. Revolve around the
// shaft, then project the front and rear edges with different line weights.
const profile = [
    [-231, 96], [-224, 98], [-216, 96], [-208, 89], [-197, 88],
    [-185, 82], [-172, 76], [-156, 73], [-149, 66], [-139, 66],
    [-136, 72], [-129, 72], [-126, 67], [-102, 65], [-78, 65],
    [-54, 65], [-30, 65], [-6, 65], [16, 64], [22, 69], [30, 69],
    [35, 64], [64, 63], [93, 62], [119, 62], [123, 70], [129, 70],
    [133, 65], [146, 62], [159, 55], [172, 44], [189, 37],
    [202, 29], [217, 28], [219, 20], [244, 20], [248, 17],
];

export const transmission: DrawDemo = (ctx, progress) => {
    const yaw = 0.51 * Math.cos(progress * Math.PI * 1.3 + 0.7);
    const roll = progress * 1.6;
    const tilt = -0.14 + 0.08 * Math.sin(progress * Math.PI * 2);
    ctx.translate(303, 177);
    ctx.rotate(tilt);

    function vertex(x: number, radius: number, angle: number, move = false) {
        const depth = Math.sin(angle) * radius;
        const projectedX = x * Math.cos(yaw) - depth * Math.sin(yaw);
        const projectedY = Math.cos(angle) * radius + 0.11 * (x * Math.sin(yaw) + depth * Math.cos(yaw));
        if (move) ctx.moveTo(projectedX, projectedY);
        else ctx.lineTo(projectedX, projectedY);
    }
    function ring(x: number, radius: number, opacity: number, start = 0, end = 2 * Math.PI) {
        ctx.beginPath();
        for (let i = 0; i <= 64; i++) vertex(x, radius, start + (end - start) * i / 64);
        ctx.strokeStyle = `rgba(187, 221, 255, ${opacity})`;
        ctx.stroke();
    }

    // Ghosted gear clusters remain visible through the housing.
    ctx.lineWidth = 1.3;
    for (const [x, radius] of [[-210, 72], [-101, 52], [-62, 45], [-14, 52], [68, 51], [109, 41]]) {
        for (let i = 0; i < 5; i++) ring(x + i * 3, radius, 0.32);
        ring(x, radius * 0.7, 0.35);
        ctx.beginPath();
        for (let i = 0; i < 28; i++) {
            const a = roll * 2 + Math.PI * i / 14;
            vertex(x, radius, a, true);
            vertex(x + 12, radius, a + 0.12);
        }
        ctx.strokeStyle = '#9dc6ff66';
        ctx.stroke();
    }
    for (const [x, radius] of profile) {
        ring(x, radius, 0.16);
        ring(x, radius, 0.43, 0, Math.PI);
    }
    for (let i = 0; i < 32; i++) {
        const angle = Math.PI * i / 16 + roll;
        ctx.beginPath();
        for (const [x, radius] of profile) vertex(x, radius + (i % 4 === 0 ? 2 : 0), angle);
        ctx.strokeStyle = Math.sin(angle) < 0 ? '#83b8f932' : '#c6e6ff80';
        ctx.stroke();
    }
    ctx.lineWidth = 2;
    for (const i of [0, 10, 19, 25, 36]) ring(profile[i][0], profile[i][1], 0.9);
    return `Transmission view, ${Math.round(progress * 100)} percent`;
};
