<script lang="ts">
    import type { CollectionEntry } from 'astro:content';
    import Icon from '../components/subcomponents/Icon.svelte';
    import ProjectRow from '../components/subcomponents/ProjectRow.svelte';

    export let projects: (CollectionEntry<'projects'>['data'] & { id: string })[] = [];
</script>

<section id="projects-section" aria-labelledby="projects-title">
    <div class="section-heading">
        <h2 id="projects-title" class="section-heading__title">Top work</h2>
        <a href="/projects" class="section-link">
            All projects <Icon name="external" size={17} />
        </a>
    </div>
    <div class="project-grid">
        {#each projects as project}
            <ProjectRow {project} cover={project.id} />
        {/each}
    </div>
</section>

<style>
    section {
        scroll-margin-top: -1rem;
    }
    .project-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.17fr) repeat(2, minmax(0, 1fr));
        gap: clamp(1rem, 1.5vw, 1.5rem);
    }
    @media (max-width: 56rem) {
        .project-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 1.375rem;
        }
    }
</style>
