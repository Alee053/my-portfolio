<script lang="ts">
    import { formatDate } from '../../lib/formatDate';
    import type { BlogSummary } from '../../lib/content';
    import Icon from './Icon.svelte';

    export let blog: BlogSummary;
    export let featured = false;
</script>

<article class="sky-card">
    <span class="sky-window" aria-hidden="true"></span>
    <div class="metadata">
        <time datetime={new Date(blog.date).toISOString()}>{formatDate(blog.date)}</time>
        <span>{blog.minutes} min read</span>
    </div>
    <div>
        <svelte:element this={featured ? 'h3' : 'h2'} class="title">
            <a href={`/blog/${blog.slug}`}>
                {blog.title}
                <span aria-hidden="true"><Icon name="arrow" size={20} /></span>
            </a>
        </svelte:element>
        {#if blog.description}<p>{blog.description}</p>{/if}
        {#if blog.tags.length}
            <ul aria-label="Topics">
                {#each blog.tags as tag}<li>{tag}</li>{/each}
            </ul>
        {/if}
    </div>
</article>

<style>
    article {
        position: relative;
        --sky-shade: linear-gradient(110deg, #05050899, #050508d4 30%, #050508be 73%, #05050865);
        display: grid;
        grid-template-columns: minmax(7.5rem, 15%) minmax(0, 1fr);
        align-items: baseline;
        gap: 1rem;
        border: 1px solid var(--ink-line);
        border-radius: 1.875rem;
        background: linear-gradient(115deg, #ffffff09, #ffffff01 68%), #141414ba;
        padding: clamp(1.5rem, 3.25vw, 2.75rem);
        box-shadow: var(--glass-edge);
    }
    .metadata {
        display: flex;
        flex-wrap: wrap;
        gap: 0.375rem 1rem;
        color: var(--ink-muted);
        font-size: 0.9375rem;
        font-variant-numeric: tabular-nums;
    }
    .metadata span {
        font-size: 0.8125rem;
        white-space: nowrap;
    }
    .title {
        font-size: clamp(1.375rem, 2.2vw, 1.875rem);
        font-weight: 550;
        letter-spacing: -0.04em;
        line-height: 1.25;
        overflow-wrap: anywhere;
    }
    a {
        display: flex;
        justify-content: space-between;
        align-items: start;
        gap: 1.75rem;
        outline: none;
    }
    a::after {
        position: absolute;
        inset: 0;
        border-radius: 1.875rem;
        content: '';
    }
    a span {
        display: grid;
        place-items: center;
        flex: none;
        width: 2.75rem;
        height: 2.75rem;
        border-radius: 50%;
        border: 1px solid var(--ink-line);
        box-shadow: var(--glass-edge);
        background: #ffffff0d;
    }
    a:focus-visible::after {
        outline: 2px solid var(--ink-highlight);
        outline-offset: 4px;
    }
    article:has(a:is(:hover, :focus-visible)) {
        border-color: #fff5;
    }
    a:is(:hover, :focus-visible) span {
        background: #eee;
        color: #111;
    }
    p {
        max-width: 70ch;
        margin-top: 0.875rem;
        color: var(--ink-muted);
        overflow-wrap: anywhere;
    }
    ul {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-top: 1.25rem;
        font-size: 0.8125rem;
        color: var(--tag-ink, #cecece);
    }
    li {
        background: #ffffff0c;
        border-radius: 999px;
        padding: 0.25rem 0.8125rem;
        overflow-wrap: anywhere;
    }
    @media (prefers-reduced-motion: no-preference) {
        article {
            transition: border-color 250ms;
        }
        a span {
            transition:
                background 250ms,
                color 250ms,
                transform 420ms var(--ease-out);
        }
        a:hover span {
            transform: translateX(4px);
        }
    }
    @media (max-width: 52rem) {
        .metadata {
            padding-right: 3rem;
            align-items: baseline;
            font-size: 0.8125rem;
        }
        article {
            grid-template-columns: minmax(0, 1fr);
            gap: 1.25rem;
            padding: 1.375rem;
        }
        a span {
            position: absolute;
            top: 0.875rem;
            right: 1rem;
        }
        ul {
            font-size: 0.75rem;
        }
    }
</style>
