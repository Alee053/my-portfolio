<script lang="ts">
    import type { CollectionEntry } from 'astro:content';
    import Icon from './Icon.svelte';

    export let project: CollectionEntry<'projects'>['data'];
    export let cover = '';
    $: primaryUrl =
        project.demo_url ||
        project.repo_url ||
        (project.blog_slug ? `/blog/${project.blog_slug}` : '');
    $: external = primaryUrl.startsWith('https://');
</script>

<article class:featured={cover} class:illustrated={project.image}>
    {#if project.image && !cover}
        <a
            class="preview"
            href={primaryUrl || project.image.src}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            aria-label={`View ${project.name}`}
        >
            <img
                src={project.image.src}
                alt={project.image.alt}
                width="800"
                height="500"
                loading="lazy"
                decoding="async"
            />
        </a>
    {:else if project.image}
        <div class="preview" data-cover={cover}>
            {#if cover === 'webby'}
                <span class="wordmark" aria-hidden="true">webby<span>_</span></span>
            {:else}
                <img
                    src={project.image.src}
                    alt=""
                    width="800"
                    height="400"
                    loading="lazy"
                    decoding="async"
                />
            {/if}
        </div>
    {/if}
    <div class="copy">
        {#if !cover}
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
        <svelte:element this={cover ? 'h3' : 'h2'} class="title">
            {#if primaryUrl}
                <a
                    href={primaryUrl}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                >
                    {project.name}
                    <Icon name={external ? 'external' : 'arrow'} size={19} />
                </a>
            {:else}
                {project.name}
            {/if}
        </svelte:element>
        <p>{cover && project.summary ? project.summary : project.subtitle}</p>
        {#if !cover && project.tags.length}
            <ul aria-label="Technologies">
                {#each project.tags as tag}
                    <li>{tag}</li>
                {/each}
            </ul>
        {/if}
        {#if !cover}
            <div class="links">
                {#if project.demo_url}
                    <a href={project.demo_url} target="_blank" rel="noopener noreferrer">
                        Visit site <Icon name="external" size={15} />
                    </a>
                {/if}
                {#if project.repo_url}
                    <a href={project.repo_url} target="_blank" rel="noopener noreferrer">
                        Source code <Icon name="external" size={15} />
                    </a>
                {/if}
                {#if project.blog_slug}
                    <a href={`/blog/${project.blog_slug}`}>
                        Read article <Icon name="arrow" size={15} />
                    </a>
                {/if}
                {#each project.links as link}
                    <a href={link.url} target="_blank" rel="noopener noreferrer">
                        {link.label}
                        <Icon name="external" size={15} />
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
        color: #cecece;
        overflow-wrap: anywhere;
    }
    .links {
        margin-top: 0.875rem;
        gap: 0 1.5rem;
    }
    .links a {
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
    .preview {
        overflow: clip;
        border-radius: calc(var(--corner) - 0.625rem);
        background: var(--ink-900);
    }
    .preview img {
        width: 100%;
        height: auto;
        aspect-ratio: 16 / 10;
        object-fit: cover;
        object-position: center top;
        filter: grayscale(1);
    }
    .featured {
        --rim: 0.5rem;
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
        font-size: clamp(1.125rem, 1.65vw, 1.44rem);
        font-weight: 560;
    }
    .featured .title a {
        width: 100%;
        justify-content: space-between;
    }
    .featured .title a::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: var(--corner);
    }
    .featured .title a:focus-visible {
        outline: none;
    }
    .featured:has(.title a:focus-visible) {
        outline: 2px solid var(--ink-highlight);
        outline-offset: 4px;
    }
    .featured p {
        font-size: 0.9375rem;
        margin-top: 0.625rem;
    }
    .featured .preview {
        position: relative;
        display: grid;
        height: clamp(10rem, 16.25vw, 14.25rem);
        place-items: center;
        border-radius: calc(var(--corner) - var(--rim));
    }
    .featured .preview::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        box-shadow: inset 0 0 0 1px #ffffff12;
    }
    .featured img {
        position: absolute;
        height: 100%;
        object-position: center;
    }
    [data-cover='webby'] {
        background: #151515 url('/images/projects/webby-waves.svg') center/cover;
    }
    .wordmark {
        font-weight: 725;
        font-size: clamp(2.75rem, 4.25vw, 4.25rem);
        letter-spacing: -0.085em;
        line-height: 1;
        color: white;
    }
    .wordmark span {
        color: #bcbcbc;
    }
    [data-cover='jm-repuestos'] {
        background: radial-gradient(ellipse, #404040 0%, #151515 75%);
    }
    [data-cover='jm-repuestos'] img {
        width: 155%;
        max-width: none;
        height: auto;
        right: 4%;
        top: 50%;
        translate: 0 -48%;
        aspect-ratio: 6 / 5;
        filter: grayscale(1) brightness(1.62) contrast(1.12);
        mask-image: radial-gradient(ellipse 26% 25% at 69% 48%, black 73%, transparent);
    }
    .featured:has(.title a:is(:hover, :focus-visible)) {
        border-color: #ffffff57;
        background-color: #2727279e;
    }
    @media (prefers-reduced-motion: no-preference) {
        .featured {
            transition:
                border-color 280ms,
                background-color 280ms,
                transform 490ms var(--ease-out);
        }
        .preview img,
        .wordmark,
        .title :global(svg) {
            transition: transform 650ms var(--ease-out);
        }
        .featured:has(.title a:hover) {
            transform: translateY(-5px);
        }
        .featured:has(.title a:is(:hover, :focus-visible)) :is(img, .wordmark),
        a.preview:hover img {
            transform: scale(1.05);
        }
        .title a:hover :global(svg) {
            transform: translate(2px, -2px);
        }
    }
    @media (max-width: 56rem) {
        .featured.illustrated {
            display: grid;
            grid-template-columns: 39% minmax(0, 1fr);
            align-items: center;
        }
        .featured .preview {
            height: 100%;
            min-height: 10.5rem;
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
            display: flex;
            flex-direction: column;
            align-items: stretch;
        }
        .featured .copy {
            padding: 1.25rem 0.875rem 1rem;
        }
        .featured .preview {
            width: 100%;
            height: auto;
            min-height: 0;
            aspect-ratio: 1.8;
        }
        .wordmark {
            font-size: clamp(2.75rem, 13vw, 4rem);
        }
        .featured .title {
            font-size: clamp(1.0625rem, 5.1vw, 1.5rem);
        }
    }
</style>
