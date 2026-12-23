<script lang="ts">
    import { projectHref, projectLinks, type Project } from '../../lib/content';
    import { demos, hasDemo } from '../../lib/demos';
    import Icon from './Icon.svelte';
    import ProjectArt from './ProjectArt.svelte';

    export let project: Project;
    export let featured = false;
    $: demo = hasDemo(project.id) ? demos[project.id] : null;
    $: primaryUrl = projectHref(project);
    $: links = projectLinks(project).filter((link) => link.url !== primaryUrl);
    $: external = primaryUrl?.startsWith('https://');
</script>

<article class="sky-card" class:featured class:illustrated={project.image} id={`work-${project.id}`}>
    <span class="sky-window" aria-hidden="true"></span>
    <ProjectArt {project} {featured} />
    <div class="copy">
        {#if !featured}
            <div class="context">
                <time datetime={String(project.year)}>{project.year}</time>
                {#if project.company}<span>{project.company}</span>{/if}
                {#if project.category}<span>{project.category}</span>{/if}
                {#if project.status}
                    <span class:live={project.status === 'In production'}>
                        {project.status}
                    </span>
                {/if}
            </div>
        {/if}
        <svelte:element this={featured ? 'h3' : 'h2'} class="title">
            {#if primaryUrl}
                <a
                    href={primaryUrl}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                >
                    <span translate="no">{project.name}</span>
                    <Icon name={external ? 'external' : 'arrow'} size={19} />
                </a>
            {:else}
                {project.name}
            {/if}
        </svelte:element>
        <p>
            {#if demo && 'result' in demo}<strong>{demo.result}</strong> · {/if}
            {featured && project.summary ? project.summary : project.subtitle}
        </p>
        {#if !featured && project.tags.length}
            <ul aria-label="Technologies">
                {#each project.tags as tag}
                    <li>{tag}</li>
                {/each}
            </ul>
        {/if}
        {#if !featured && links.length}
            <div class="links">
                {#each links as link}
                    {@const outbound = link.url.startsWith('https://')}
                    <a href={link.url} target={outbound ? '_blank' : undefined}
                        rel={outbound ? 'noopener noreferrer' : undefined}>
                        {link.label}<span class="sr-only"> for {project.name}</span>
                        <Icon name={outbound ? 'external' : 'arrow'} size={15} />
                    </a>
                {/each}
            </div>
        {/if}
    </div>
</article>

<style>
    article {
        --corner: 1.875rem;
        position: relative;
        min-width: 0;
        padding: clamp(1.125rem, 2vw, 1.75rem);
        background: linear-gradient(118deg, #ffffff0c, #ffffff03 68%), #121212b8;
        border: 1px solid var(--ink-line);
        border-radius: var(--corner);
        box-shadow: var(--glass-edge);
    }
    .illustrated {
        display: grid;
        grid-template-columns: minmax(0, 31%) minmax(0, 1fr);
        gap: clamp(1.5rem, 3.5vw, 3.125rem);
        align-items: center;
    }
    .copy {
        min-width: 0;
    }
    .context,
    ul,
    .links {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.375rem 0.875rem;
        color: var(--ink-muted);
        font-size: 0.8125rem;
        line-height: 1.45;
    }
    .context {
        margin-bottom: 0.625rem;
    }
    .context span {
        display: inline-flex;
        gap: 0.875rem;
        align-items: center;
    }
    .context span::before {
        content: '';
        width: 3px;
        height: 3px;
        border-radius: 50%;
        background: currentColor;
    }
    .context .live {
        color: var(--ink-text);
    }
    .title {
        font-size: clamp(1.35rem, 2.15vw, 1.875rem);
        line-height: 1.24;
        overflow-wrap: anywhere;
    }
    .title a {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        width: fit-content;
    }
    strong {
        font-weight: 560;
        color: var(--ink-text);
    }
    .title :global(svg) {
        flex: none;
    }
    p {
        max-width: 67ch;
        margin-top: 0.65rem;
        color: var(--ink-muted);
        line-height: 1.55;
        overflow-wrap: anywhere;
    }
    ul {
        gap: 0.5rem;
        margin-top: 1.125rem;
    }
    li {
        padding: 0.28rem 0.8rem;
        border-radius: 2rem;
        background: #ffffff0d;
        color: var(--tag-ink, #cecece);
        overflow-wrap: anywhere;
    }
    .links {
        margin-top: 0.875rem;
        gap: 0 1.5rem;
    }
    .links a {
        position: relative;
        z-index: 2;
        display: inline-flex;
        min-height: 2.75rem;
        align-items: center;
        gap: 0.45rem;
        color: var(--ink-text);
        font-size: 0.875rem;
        font-weight: 500;
    }
    .links a:hover,
    article:not(.featured) .title a:hover {
        text-decoration: underline;
        text-underline-offset: 4px;
    }
    .featured {
        --rim: 0.5rem;
        --sky-shade: linear-gradient(110deg, #05050a44, #040408ba 28%, #040408ab 76%, #040408a0);
        --sky-zoom: 1.75;
        display: flex;
        flex-direction: column;
        align-items: stretch;
        padding: var(--rim);
        border-color: #ffffff30;
        background: var(--glass-shade);
        backdrop-filter: blur(26px);
        box-shadow:
            var(--glass-edge),
            0 12px 36px #0002;
    }
    .featured.illustrated {
        gap: 0;
    }
    .featured .copy {
        padding: 1.25rem 1rem 1.125rem;
    }
    .featured .title {
        font-size: clamp(1.125rem, 1.6vw, 1.44rem);
        font-weight: 560;
    }
    .featured .title a {
        width: 100%;
        gap: 0.625rem;
        justify-content: space-between;
    }
    .title a::after {
        z-index: 1;
        content: '';
        position: absolute;
        inset: 0;
        border-radius: var(--corner);
    }
    .title a:focus-visible {
        outline: none;
    }
    article:has(.title a:focus-visible) {
        outline: 2px solid var(--ink-highlight);
        outline-offset: 4px;
    }
    .featured p {
        font-size: 0.9375rem;
        margin-top: 0.625rem;
    }
    @media (hover: hover) and (prefers-reduced-motion: no-preference) {
        .featured {
            --lift: 5px;
            transition: transform 490ms var(--ease-out);
            transform: translateY(calc(var(--reveal) * var(--lift) * -1));
        }
        /* Keep the original bottom edge clickable while the card rises. */
        .featured:hover .title a::after {
            bottom: calc(-1 * var(--lift));
        }
    }
    @media (prefers-reduced-motion: no-preference) {
        .title :global(svg) {
            transition: transform 650ms var(--ease-out);
            transform: translateX(calc(var(--reveal) * 3px));
        }
    }
    @media (max-width: 56rem) {
        .featured.illustrated {
            display: grid;
            grid-template-columns: 39% minmax(0, 1fr);
            align-items: center;
        }
        .featured .copy {
            padding: 1.25rem;
        }
        .featured .title {
            font-size: 1.25rem;
        }
    }
    @media (max-width: 42rem) {
        article {
            --corner: 1.625rem;
        }
        .illustrated,
        .featured.illustrated {
            /* On narrow screens the title moves above the artwork. */
            --sky-shade: linear-gradient(
                #05050899 4.75rem, #05050852 8rem, #050508b8 13rem, #050508c0
            );
            display: flex;
            flex-direction: column;
            align-items: stretch;
        }
        .illustrated {
            gap: 0.875rem;
        }
        .copy, .featured .copy {
            display: contents;
        }
        .illustrated .title {
            order: -1;
        }
        .title a {
            width: 100%;
            justify-content: space-between;
        }
        .context, ul, p, .links {
            margin: 0;
        }
        .featured .title {
            padding: 0.75rem 0.875rem 1rem;
            font-size: clamp(1.0625rem, 5.1vw, 1.5rem);
        }
        .featured p {
            padding: 0.25rem 0.875rem 0.875rem;
        }
    }
</style>
