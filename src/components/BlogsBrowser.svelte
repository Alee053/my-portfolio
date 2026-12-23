<script lang="ts">
    import type { BlogSummary } from '../lib/content';
    import BlogRow from './subcomponents/BlogRow.svelte';
    import CollectionBrowser from './subcomponents/CollectionBrowser.svelte';

    export let blogs: BlogSummary[] = [];

    let searchQuery = '';
    let activeTags: string[] = [];
    let sortDirection: 'desc' | 'asc' = 'desc';

    $: query = searchQuery.trim().toLowerCase();
    $: filteredBlogs = blogs
        .filter(({ title, description, tags }) => {
            const fields = [title, description, ...tags];
            return (
                (!query || fields.some((field) => field.toLowerCase().includes(query))) &&
                activeTags.every((tag) => tags.includes(tag))
            );
        })
        .sort((a, b) => {
            const delta = new Date(a.date).getTime() - new Date(b.date).getTime();
            return sortDirection === 'desc' ? -delta : delta;
        });
</script>

<section class="browser" aria-labelledby="collection-title">
    <CollectionBrowser
        kind="article"
        items={blogs}
        resultCount={filteredBlogs.length}
        bind:searchQuery
        bind:activeTags
    >
        <select
            slot="sort"
            name="article-sort"
            aria-label="Sort articles by date"
            bind:value={sortDirection}
        >
            <option value="desc">Newest first</option>
            <option value="asc">Oldest first</option>
        </select>
        {#each filteredBlogs as blog (blog.slug)}
            <BlogRow {blog} />
        {/each}
    </CollectionBrowser>
</section>
