// Keep the original public URLs stable for Decap and social previews.
export const previews = [
    { name: 'webby', width: 1536 },
    { name: 'jm-repuestos', width: 1440 },
    { name: 'f1-ai', width: 960 },
];
export const previewWidths = [480, 800, 1120];

export function previewSources(src: string) {
    const photo = previews.find(({ name }) => src === `/images/projects/${name}.webp`);
    if (!photo) return undefined;
    return [
        ...previewWidths
            .filter((width) => width < photo.width)
            .map((width) => `/images/${photo.name}-${width}.webp ${width}w`),
        `${src} ${photo.width}w`,
    ].join(', ');
}
