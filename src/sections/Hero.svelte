<script lang="ts">
    import Icon from '../components/subcomponents/Icon.svelte';
    import LocalTime from '../components/LocalTime.svelte';
    import { SITE } from '../lib/site';
</script>

<section id="hero-section" class="hero" aria-labelledby="hero-title">
    <p class="location">
        <Icon name="globe" size={16} /> Cochabamba, Bolivia
        <LocalTime />
    </p>
    <h1 id="hero-title" translate="no">Alejandro Castro</h1>
    <p class="role">
        {SITE.role} at
        <a
            href={SITE.companyUrl}
            target="_blank"
            rel="noopener noreferrer"
            translate="no"
        >
            {SITE.company}<Icon name="external" size={19} />
        </a>
    </p>
    <slot />
</section>

<style>
    .hero {
        display: flex;
        min-height: clamp(29.5rem, 38vw, 39rem);
        flex-direction: column;
        justify-content: center;
        align-items: center;
        padding-block: 3.5rem 5.375rem;
        text-align: center;
    }
    .location {
        display: flex;
        align-items: center;
        gap: 0.55rem;
        color: #dedede;
        font-size: 0.9375rem;
        font-weight: 450;
        letter-spacing: -0.012em;
    }
    h1 {
        width: 100%;
        margin: 1.375rem 0 calc(1.875rem - 0.08em);
        font: 640 min(9.88vw, 9.3rem)/1 var(--font-display);
        letter-spacing: -0.06em;
        /* Keep the descender of the j inside the clipped gradient. */
        padding: 0 0.06em 0.08em 0;
        text-align: center;
    }
    @supports (background-clip: text) {
        @media (forced-colors: none) {
            h1 {
                background: linear-gradient(178deg, #fff 38%, #dedede 79%, #a9a9a9);
                background-clip: text;
                color: transparent;
            }
        }
    }
    .role {
        color: #d0d0d0;
        font-size: clamp(1.25rem, 1.9vw, 1.75rem);
        font-weight: 420;
        letter-spacing: -0.04em;
        line-height: 1.35;
    }
    .role a {
        display: inline-flex;
        align-items: center;
        gap: 0.16em;
        color: var(--ink-text);
        font-weight: 530;
    }
    .role a:hover {
        text-decoration: underline;
        text-underline-offset: 0.2em;
    }
    .role :global(svg) {
        width: 0.82em;
        height: 0.82em;
    }
    @media (max-width: 42rem) {
        .hero {
            min-height: auto;
            padding-block: clamp(4.5rem, 11svh, 6.5rem) clamp(5rem, 12svh, 7.5rem);
        }
        h1 {
            font-size: min(16.7vw, 6.75rem);
            line-height: 0.98;
            letter-spacing: -0.065em;
            margin-bottom: calc(1.65rem - 0.08em);
        }
        .location {
            font-size: 0.8125rem;
        }
        .role {
            font-size: clamp(1rem, 4.6vw, 1.25rem);
        }
    }
</style>
