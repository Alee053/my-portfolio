<script lang="ts">
    import Icon from './Icon.svelte';
    import '../../styles/browser.css';

    export let kind: 'project' | 'article';
    export let items: { tags: string[] }[];
    export let resultCount: number;
    export let searchQuery = '';
    export let activeTags: string[] = [];
    export let groups: string[] = [];
    export let group = 'All';

    let search: HTMLInputElement;
    let filterButton: HTMLButtonElement;
    let showTags = false;
    $: isProject = kind === 'project';
    $: tags = [...new Set(items.flatMap((item) => item.tags))]
        .filter((tag) => !isProject || (tag !== 'AI' && tag !== 'AI/ML'))
        .sort((a, b) => a.localeCompare(b, 'en'));
    $: filtered = group !== 'All' || activeTags.length > 0 || searchQuery.trim() !== '';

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
        group = 'All';
        activeTags = [];
        searchQuery = '';
        (filterButton ?? search).focus();
    }
</script>

<div class="browser-tools">
    {#if groups.length}
        <div class="project-groups" role="group" aria-label="Project categories">
            {#each groups as label}
                <button type="button" aria-pressed={group === label} onclick={() => (group = label)}>
                    {label}
                </button>
            {/each}
        </div>
    {/if}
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
            bind:this={filterButton}
            type="button"
            class="browser-field filter-control"
            aria-expanded={showTags}
            aria-controls={`${kind}-tags`}
            onclick={() => (showTags = !showTags)}
        >
            <Icon name="filter" size={18} />
            <span>{isProject ? 'More filters' : 'Filter by tag'}</span>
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
        {#if activeTags.length && !showTags}
            <div class="active-filters" role="group" aria-label="Active filters">
                {#each activeTags as tag}
                    <button
                        type="button"
                        class="filter-chip"
                        aria-label={`Remove ${tag} filter`}
                        onclick={() => {
                            toggleTag(tag);
                            filterButton.focus({ preventScroll: true });
                        }}
                    >
                        {tag} <Icon name="close" size={14} />
                    </button>
                {/each}
            </div>
        {/if}
    {/if}
</div>

<div class="browser-results">
    <p class="browser-result-count" role="status">
        {resultCount} {kind}{resultCount === 1 ? '' : 's'}{filtered ? ' found' : ''}
    </p>
    {#if filtered && resultCount}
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
