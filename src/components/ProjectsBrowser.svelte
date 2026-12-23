<script lang="ts">
    import { onMount } from 'svelte';
    import type { Project } from '../lib/content';
    import CollectionBrowser from './subcomponents/CollectionBrowser.svelte';
    import ProjectRow from './subcomponents/ProjectRow.svelte';

    export let projects: Project[] = [];

    const groups = ['All', 'Webby', 'AI', 'Simulations'];
    let group = 'All';
    let searchQuery = '';
    let activeTags: string[] = [];
    let sortMode: 'featured' | 'az' | 'za' = 'featured';
    let ready = false;

    function matchesGroup({ company, tags }: Project, selected: string) {
        if (selected === 'Webby') return company === 'Webby';
        if (selected === 'AI') return tags.some((tag) => ['AI', 'AI/ML', 'Embeddings'].includes(tag));
        if (selected === 'Simulations') return tags.some((tag) => ['Gymnasium', 'Physics', 'Robotics'].includes(tag));
        return true;
    }

    // One entry per visit. Leave Astro's history index and scroll position intact.
    onMount(() => {
        const params = new URLSearchParams(location.search);
        searchQuery = params.get('q') ?? '';
        group = groups.find((name) => name.toLowerCase() === params.get('group')) ?? 'All';
        const order = params.get('sort');
        if (order === 'az' || order === 'za') sortMode = order;
        const tags = new Set(projects.flatMap((project) => project.tags));
        activeTags = [...new Set(params.getAll('tag'))].filter((tag) =>
            tags.has(tag) && tag !== 'AI' && tag !== 'AI/ML'
        );
        ready = true;
    });

    function remember(search: string, category: string, tags: string[], sort: string) {
        const url = new URL(location.href);
        for (const key of ['q', 'group', 'tag', 'sort']) url.searchParams.delete(key);
        if (search.trim()) url.searchParams.set('q', search.trim());
        if (category !== 'All') url.searchParams.set('group', category.toLowerCase());
        for (const tag of tags) url.searchParams.append('tag', tag);
        if (sort !== 'featured') url.searchParams.set('sort', sort);
        if (url.href !== location.href) history.replaceState(history.state, '', url);
    }

    $: if (ready) remember(searchQuery, group, activeTags, sortMode);
    $: query = searchQuery.trim().toLowerCase();
    $: filteredProjects = projects
        .filter((project) => {
            const { name, subtitle, summary, company, category, tags } = project;
            const fields = [name, subtitle, summary, company, category, ...tags];
            return (
                matchesGroup(project, group) &&
                (!query || fields.some((field) => field?.toLowerCase().includes(query))) &&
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
        {groups}
        bind:group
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
        {#each filteredProjects as project (project.id)}
            <ProjectRow {project} />
        {/each}
    </CollectionBrowser>
</section>
