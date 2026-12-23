<script lang="ts">
    import Icon from './Icon.svelte';
    import '../../styles/browser.css';

    export let kind: 'project' | 'article';
    export let items: { tags: string[] }[];
    export let resultCount: number;
    export let searchQuery = '';
    export let activeTags: string[] = [];

    let search: HTMLInputElement;
    let showTags = false;
    $: isProject = kind === 'project';
    $: tags = [...new Set(items.flatMap((item) => item.tags))].sort((a, b) =>
        a.localeCompare(b, 'en')
    );
    $: filtered = activeTags.length > 0 || searchQuery.trim() !== '';

    function toggleTag(tag: string) {
        activeTags = activeTags.includes(tag)
            ? activeTags.filter((current) => current !== tag)
            : [...activeTags, tag];
    }

    function clearSearch() {
        searchQuery = '';
        search.focus();
    }

    function clearFilters() {
        activeTags = [];
        clearSearch();
    }
</script>

<div class="browser-tools">
    <div class="browser-field search-control">
        <label for={`${kind}-search`}>
            <Icon name="search" size={20} />
            <span class="sr-only">
                {isProject
                    ? 'Search projects by name, company, or tag'
                    : 'Search by title or tag'}
            </span>
        </label>
        <input
            bind:this={search}
            bind:value={searchQuery}
            id={`${kind}-search`}
            type="search"
            name={isProject ? 'project-search' : 'blog-search'}
            placeholder={isProject ? 'Search projects…' : 'Search by title or tag…'}
            autocomplete="off"
            onkeydown={(event) => {
                if (event.key === 'Escape' && !event.isComposing) clearSearch();
            }}
        />
        {#if searchQuery}
            <button type="button" aria-label="Clear search" onclick={clearSearch}>
                <Icon name="close" size={17} />
            </button>
        {/if}
    </div>
    <label class="browser-field sort-control">
        <span>Sort</span>
        <slot name="sort" />
        <Icon name="chevron" size={17} />
    </label>
    {#if tags.length}
        <button
            type="button"
            class="browser-field filter-control"
            aria-expanded={showTags}
            aria-controls={`${kind}-tags`}
            onclick={() => (showTags = !showTags)}
        >
            <Icon name="filter" size={18} />
            <span>Filter by tag{activeTags.length ? ` (${activeTags.length})` : ''}</span>
            <Icon name="chevron" size={17} />
        </button>
        <div class="browser-filters" id={`${kind}-tags`} hidden={!showTags}>
            {#each tags as tag}
                <button
                    type="button"
                    onclick={() => toggleTag(tag)}
                    class="filter-chip"
                    aria-pressed={activeTags.includes(tag)}
                >
                    {#if activeTags.includes(tag)}
                        <Icon name="check" size={15} />
                    {:else}
                        <span class="tag-dot" aria-hidden="true"></span>
                    {/if}
                    {tag}
                </button>
            {/each}
        </div>
    {/if}
</div>

<div class="browser-results">
    <p class="browser-result-count" role="status">
        {resultCount} of {items.length}
        {kind}{items.length === 1 ? '' : 's'}
    </p>
    {#if filtered}
        <button
            type="button"
            onclick={clearFilters}
            class="clear-control"
            aria-label={`Clear filters for ${kind}s`}
        >
            Clear filters <Icon name="close" size={15} />
        </button>
    {/if}
</div>
<div class="browser-card-list">
    {#if resultCount}
        <slot />
    {:else}
        <div class="browser-empty">
            {#if filtered}
                <p>No {kind}s match these filters.</p>
                <button type="button" onclick={clearFilters} class="clear-control">
                    Clear filters
                </button>
            {:else}
                <p>No {kind}s yet.</p>
            {/if}
        </div>
    {/if}
</div>
