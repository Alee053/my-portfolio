import type { CollectionEntry } from 'astro:content';
import { hasDemo } from './demos';

export type Project = CollectionEntry<'projects'>['data'] & { id: string };

export function projectHref(project: Project) {
    if (hasDemo(project.id)) return `/projects/${project.id}`;
    return (
        project.demo_url ||
        project.repo_url ||
        (project.blog_slug ? `/blog/${project.blog_slug}` : undefined)
    );
}

export function projectLinks(project: Project) {
    const links = [];
    if (project.demo_url) links.push({ label: 'Visit site', url: project.demo_url });
    if (project.blog_slug)
        links.push({ label: 'Read article', url: `/blog/${project.blog_slug}` });
    if (project.repo_url) links.push({ label: 'Source code', url: project.repo_url });
    return [...links, ...project.links];
}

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
