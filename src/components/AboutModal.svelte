<script lang="ts">
    import BaseModal from './BaseModal.svelte';
    import Icon from './subcomponents/Icon.svelte';
    import { SITE } from '../lib/site';
</script>

<BaseModal id="about-modal" title="About me">
    <p>
        I’m Alejandro Castro, a software engineer based in Cochabamba, Bolivia.
        I study Systems Engineering at UCB San Pablo.
    </p>

    <section>
        <h3>Co-founder &amp; CTO at {SITE.company}</h3>
        <p>
            My team and I build Webby Commerce, a platform that helps merchants sell
            online and in stores. We also build custom software for clients like JM
            Repuestos Automotores.
        </p>
        <div class="company-links">
            <a href={SITE.companyUrl} target="_blank" rel="noopener noreferrer">
                About {SITE.company}
                <Icon name="external" size={15} />
            </a>
            <a href={SITE.companyGithub} target="_blank" rel="noopener noreferrer">
                {SITE.company} on GitHub
                <Icon name="external" size={15} />
            </a>
        </div>
    </section>

    <section>
        <h3>Education and awards</h3>
        <ul>
            <li>
                Represented Bolivia at the 2022 International Olympiad in Informatics
                (IOI).
            </li>
            <li>Earned a full scholarship at UCB San Pablo, with a 3.8/4.0 GPA.</li>
            <li>Selected for the U.S. Embassy’s Conecta Mentora fellowship (top 6%).</li>
            <li>Graduated first in a class of 145 at Colegio San Agustín.</li>
        </ul>
    </section>

    <section>
        <h3>Technical interests</h3>
        <p>
            Full-stack development, system design, applied AI, algorithms, and developer
            tools.
        </p>
    </section>
    <section class="credits">
        <h3>Behind this site</h3>
        <p>
            The background shows the
            <a
                href="https://science.nasa.gov/asset/webb/tarantula-nebula-nircam-image/"
                target="_blank"
                rel="noopener noreferrer">Tarantula Nebula</a
            >
            through Webb’s NIRCam. The sky and project cards reveal its colors as you explore.
            Image by NASA, ESA, CSA, STScI,
            and the Webb ERO Production Team.
        </p>
    </section>
</BaseModal>

<style>
    p,
    ul {
        color: var(--ink-muted);
    }
    section {
        margin-top: 1.5rem;
        border-top: 1px solid var(--ink-line);
        padding-top: 1.25rem;
    }
    h3 {
        margin-bottom: 0.625rem;
        font-size: 1.25rem;
        font-weight: 600;
        letter-spacing: -0.035em;
    }
    .company-links {
        display: flex;
        flex-wrap: wrap;
        gap: 0 1.25rem;
    }
    a {
        display: inline-flex;
        min-height: 2.75rem;
        align-items: center;
        gap: 0.5rem;
        margin-top: 0.5rem;
        color: var(--ink-accent);
        font-size: 0.9375rem;
    }
    a:hover {
        text-decoration: underline;
        color: var(--ink-text);
    }
    .credits p {
        font-size: 0.875rem;
    }
    .credits a {
        display: inline;
        font-size: inherit;
        text-decoration: underline;
        text-underline-offset: 3px;
    }
    ul {
        display: grid;
        gap: 0.75rem;
    }
    li {
        position: relative;
        padding-left: 1rem;
    }
    li::before {
        position: absolute;
        left: 0;
        color: var(--ink-accent);

        content: '•';
    }
</style>
