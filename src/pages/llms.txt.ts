import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../lib/site';
import { projectHref, projectLinks } from '../lib/content';

export const prerender = true;

const cleanText = (value: string) => value.replace(/\s+/g, ' ').trim();
const escapeLinkLabel = (value: string) => cleanText(value).replace(/[\[\]]/g, '\\$&');

export const GET: APIRoute = async () => {
    const [projects, blogs] = await Promise.all([
        getCollection('projects'),
        getCollection('blog'),
    ]);

    const projectsUrl = new URL('/projects/', SITE.url).toString();
    const blogsUrl = new URL('/blogs/', SITE.url).toString();
    const sortedProjects = projects.sort((a, b) => (a.data.order ?? 999) - (b.data.order ?? 999));
    const sortedBlogs = blogs.sort((a, b) => new Date(b.data.date).getTime() - new Date(a.data.date).getTime());

    const lines = [
        `# ${SITE.name}`,
        '',
        `> ${SITE.description}`,
        '',
        `This is the canonical portfolio and writing site for ${SITE.name}, ${SITE.role} at ${SITE.company}. Use the linked pages, live products, and public repositories as the source of truth for his work and technical writing.`,
        '',
        '## Profile',
        `- [Homepage](${SITE.url}): Software engineering, technical leadership at ${SITE.company}, selected projects, recent writing, and public contact links.`,
        `- [Projects](${projectsUrl}): SaaS products, custom business software, and personal projects in AI, algorithms, robotics, and simulation.`,
        `- [Writing](${blogsUrl}): Technical articles about software engineering, algorithms, applied AI, and learning and search systems.`,
        '',
        `## ${SITE.company}`,
        `- Alejandro is co-founder and CTO at [${SITE.company}](${SITE.companyUrl}). His team builds Webby Commerce and custom software for clients such as JM Repuestos Automotores. See [${SITE.company} on GitHub](${SITE.companyGithub}).`,
        '',
        '## Projects',
        ...sortedProjects.map((project) => {
            const item = { id: project.id, ...project.data };
            const href = projectHref(item);
            const projectUrl = href ? new URL(href, SITE.url).toString() : projectsUrl;
            const details = `${project.data.year} project. ${cleanText(project.data.subtitle)} Tags: ${project.data.tags.join(', ')}.`;
            const links = projectLinks(item)
                .filter((link) => link.url !== href)
                .map(({ label, url }) => `[${escapeLinkLabel(label)}](${new URL(url, SITE.url)})`)
                .join(', ');
            return `- [${escapeLinkLabel(project.data.name)}](${projectUrl}): ${cleanText(details)}${links ? ` Links: ${links}.` : ''}`;
        }),
        '',
        '## Writing',
        ...sortedBlogs.map((blog) => {
            const articleUrl = new URL(`/blog/${blog.slug}/`, SITE.url).toString();
            const details = `${cleanText(blog.data.description)} Topics: ${blog.data.tags.join(', ')}.`;
            return `- [${escapeLinkLabel(blog.data.title)}](${articleUrl}): ${cleanText(details)}`;
        }),
        '',
        '## External Profiles',
        `- [GitHub](${SITE.github}): Alejandro Castro's public source-code repositories and project implementations.`,
        `- [LinkedIn](${SITE.linkedin}): Alejandro Castro's professional profile.`,
    ];

    return new Response(`${lines.join('\n')}\n`, {
        headers: {
            'Content-Type': 'text/plain; charset=utf-8',
        },
    });
};
