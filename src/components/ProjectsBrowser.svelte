<script lang="ts">
    import type { CollectionEntry } from 'astro:content';
    import CollectionBrowser from './subcomponents/CollectionBrowser.svelte';
    import ProjectRow from './subcomponents/ProjectRow.svelte';

    export let projects: CollectionEntry<'projects'>['data'][] = [];

    let searchQuery = '';
    let activeTags: string[] = [];
    let sortMode: 'featured' | 'az' | 'za' = 'featured';

    $: query = searchQuery.trim().toLowerCase();
    $: filteredProjects = projects
        .filter(({ name, subtitle, summary, company, category, tags }) => {
            const fields = [name, subtitle, summary, company, category, ...tags];
            return (
                (!query ||
                    fields.some((field) => field?.toLowerCase().includes(query))) &&
                activeTags.every((tag) => tags.includes(tag))
            );
        })
        .sort((a, b) => {
            if (sortMode === 'featured') return (a.order ?? 999) - (b.order ?? 999);
            return sortMode === 'az'
                ? a.name.localeCompare(b.name)
                : b.name.localeCompare(a.name);
        });
</script>

<section class="browser" aria-labelledby="collection-title">
    <CollectionBrowser
        kind="project"
        items={projects}
        resultCount={filteredProjects.length}
        bind:searchQuery
        bind:activeTags
    >
        <select
            slot="sort"
            name="project-sort"
            aria-label="Sort projects"
            bind:value={sortMode}
        >
            <option value="featured">Featured</option>
            <option value="az">A–Z</option>
            <option value="za">Z–A</option>
        </select>
        {#each filteredProjects as project (project.name)}
            <ProjectRow {project} />
        {/each}
    </CollectionBrowser>
</section>
