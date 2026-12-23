import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { previews, previewWidths } from '../../lib/images';

export const prerender = true;

export function getStaticPaths() {
    const variants = [
        { name: 'sky', source: 'tarantula-mobile', width: 880 },
        { name: 'sky', source: 'tarantula-2000', width: 1580 },
        ...previews.flatMap(({ name, width: original }) =>
            previewWidths
                .filter((width) => width < original)
                .map((width) => ({ name, source: `projects/${name}`, width }))
        ),
    ];
    return variants.map(({ name, source, width }) => ({
        params: { variant: `${name}-${width}` },
        props: { source, width },
    }));
}

export const GET: APIRoute<{ source: string; width: number }> = async ({ props }) => {
    const bytes = await sharp(`public/images/${props.source}.webp`)
        .resize(props.width)
        .webp({ quality: 76 })
        .toBuffer();
    return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/webp' } });
};
