<script lang="ts">
    import type { Project } from '../../lib/content';
    import { hasDemo, demos } from '../../lib/demos';
    import { previewSources } from '../../lib/images';
    import Icon from './Icon.svelte';

    export let project: Project;
    export let featured = false;
    export let detail = false;

    $: demo = hasDemo(project.id) ? demos[project.id] : null;
</script>

{#if project.image}
    <project-art
        class:featured
        class:detail
        data-demo={demo ? project.id : undefined}
        data-glass-skip=""
    >
        <div class="surface" style:view-transition-name={demo ? `preview-${project.id}` : undefined}>
            <img
                src={project.image.src}
                srcset={previewSources(project.image.src)}
                sizes={detail ? '(max-width: 56rem) 90vw, 660px' : 'auto, (max-width: 42rem) 85vw, 420px'}
                alt={featured ? '' : project.image.alt}
                loading={detail ? 'eager' : 'lazy'}
                decoding="async"
            />
            {#if demo}
                <canvas width="600" height="340" aria-hidden="true"></canvas>
            {/if}
        </div>
        {#if detail && demo}
            <div class="playback">
                <button type="button" aria-label="Play preview">
                    <span class="play"><Icon name="play" size={16} /></span>
                    <span class="pause"><Icon name="pause" size={16} /></span>
                </button>
                <input type="range" min="0" max="1000" value="0" aria-label={demo.label} />
                <output aria-live="off"></output>
            </div>
        {/if}
    </project-art>
{/if}

<style>
    project-art {
        display: block;
        width: 100%;
        min-width: 0;
        --art-radius: calc(var(--corner, 1.875rem) - 0.625rem);
    }
    .surface {
        position: relative;
        overflow: clip;
        border-radius: var(--art-radius);
        background: #101113;
        aspect-ratio: 16 / 10;
        isolation: isolate;
    }
    .surface::after {
        position: absolute;
        content: '';
        inset: 0;
        border-radius: inherit;
        box-shadow: inset 0 0 0 1px #ffffff15;
        pointer-events: none;
    }
    img, canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center top;
    }
    img {
        filter: grayscale(calc(1 - var(--reveal, 1)));
    }
    canvas {
        opacity: 0;
        pointer-events: none;
    }
    project-art:global([data-show]) canvas { opacity: 1; }
    .featured .surface {
        height: clamp(10rem, 16.25vw, 14.25rem);
        aspect-ratio: auto;
        border-radius: calc(var(--corner) - var(--rim));
    }
    .featured[data-demo='webby'] img {
        object-position: 12% top;
        transform-origin: 15% 30%;
    }
    .featured[data-demo='jm-repuestos'] .surface {
        background: radial-gradient(ellipse, #404040 0%, #151515 75%);
    }
    .featured[data-demo='jm-repuestos'] img {
        width: 155%;
        max-width: none;
        height: auto;
        aspect-ratio: 6 / 5;
        inset: 50% 4% auto auto;
        translate: 0 -48%;
        filter: grayscale(calc(1 - var(--reveal))) brightness(1.62) contrast(1.12) saturate(1.55);
        mask-image: radial-gradient(ellipse 26% 25% at 69% 48%, black 73%, transparent);
    }
    .detail .surface {
        aspect-ratio: 30 / 17;
        border: 1px solid var(--ink-line);
        border-radius: 1.25rem;
    }
    .playback {
        display: flex;
        visibility: hidden;
        align-items: center;
        gap: 1rem;
        padding: 0.875rem 0.25rem 0.125rem;
    }
    project-art:global([data-show]) .playback { visibility: visible; }
    @media (scripting: none) {
        .playback { display: none; }
    }
    .playback button {
        display: grid;
        flex: none;
        place-items: center;
        width: 2.75rem;
        height: 2.75rem;
        border-radius: 50%;
        border: 1px solid #fff4;
        background: var(--glass-shade);
        box-shadow: var(--glass-edge);
    }
    .playback button:hover { background: #fff2; }
    project-art:global([data-playing]) .play, .pause { display: none; }
    project-art:global([data-playing]) .pause { display: block; }
    input {
        flex: 1;
        min-width: 0;
        height: 2.75rem;
        accent-color: white;
        cursor: pointer;
        touch-action: pan-y;
    }
    output {
        min-width: 4ch;
        color: var(--ink-muted);
        font: 0.8125rem var(--font-mono);
        text-align: right;
    }
    @media (prefers-reduced-motion: no-preference) {
        canvas { transition: opacity 350ms ease; }
        .featured img {
            transition: transform 650ms var(--ease-out), filter var(--reveal-duration) ease;
            transform: scale(calc(1 + var(--reveal) * 0.032));
        }
        img { transition: filter var(--reveal-duration) ease; }
    }
    @media (min-width: 42.001rem) and (max-width: 56rem) {
        .featured, .featured .surface { height: 100%; min-height: 10.5rem; }
    }
    @media (max-width: 42rem) {
        .featured .surface { height: auto; aspect-ratio: 1.8; }
    }
</style>
