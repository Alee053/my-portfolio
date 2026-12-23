import type { DrawDemo } from './index';

async function loadImage(name: string) {
    const photo = new Image();
    photo.src = `/images/demos/webby-${name}.webp`;
    await photo.decode();
    return photo;
}

export async function commerce(): Promise<DrawDemo> {
    const [store, register] = await Promise.all([loadImage('store'), loadImage('register')]);
    return (ctx, progress) => {
        const mix =
            (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, (progress - 0.26) / 0.48)))) / 2;
        function panel(
            image: HTMLImageElement,
            center: number,
            height: number,
            angle: number,
            alpha: number
        ) {
            const width = (image.naturalWidth / image.naturalHeight) * height;
            ctx.save();
            ctx.translate(center, 157);
            ctx.rotate(angle);
            ctx.globalAlpha = alpha;
            ctx.shadowColor = '#000a';
            ctx.shadowBlur = 24;
            ctx.shadowOffsetY = 8;
            ctx.fillStyle = '#151625';
            ctx.beginPath();
            ctx.roundRect(-width / 2, -height / 2, width, height, 14);
            ctx.fill();
            ctx.shadowBlur = ctx.shadowOffsetY = 0;
            ctx.clip();
            ctx.drawImage(image, -width / 2, -height / 2, width, height);
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#ffffff45';
            ctx.stroke();
            ctx.restore();
        }
        const drawStore = () =>
            panel(store, 226 - mix * 129, 270 - mix * 75, -0.05 - mix * 0.1, 1 - mix * 0.4);
        const drawRegister = () =>
            panel(
                register,
                397 - mix * 63,
                173 + mix * 100,
                0.08 * (1 - mix),
                0.6 + mix * 0.4
            );
        if (mix < 0.5) drawRegister();
        drawStore();
        if (mix >= 0.5) drawRegister();
        ctx.fillStyle = '#e7edff';
        ctx.font = '500 19px Onest, sans-serif';
        ctx.textAlign = 'center';
        const title = mix < 0.5 ? 'Customer storefront' : 'Merchant dashboard';
        ctx.fillText(title, 300, 325);
        return title;
    };
}
