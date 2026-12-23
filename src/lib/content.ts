import type { CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>['data'] & { id: string };

export type BlogSummary = Pick<
    CollectionEntry<'blog'>['data'],
    'title' | 'description' | 'tags' | 'date'
> & {
    slug: string;
    minutes: number;
};

export function readingMinutes(markdown: string) {
    const prose = markdown.replace(/```[\s\S]*?```/g, '').replace(/!\[.*?\]\(.*?\)/g, '');
    return Math.max(1, Math.ceil((prose.match(/[\p{L}\p{N}]+/gu)?.length ?? 0) / 210));
}

export function summarizeBlog({ slug, data, body }: CollectionEntry<'blog'>): BlogSummary {
    const { title, description, date, tags } = data;
    return { slug, title, description, date, tags, minutes: readingMinutes(body) };
}
