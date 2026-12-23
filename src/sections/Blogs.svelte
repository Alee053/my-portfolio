<script lang="ts">
    import Icon from '../components/subcomponents/Icon.svelte';
    import BlogRow from '../components/subcomponents/BlogRow.svelte';
    import type { BlogSummary } from '../lib/content';

    export let blogs: BlogSummary[] = [];
</script>

{#if blogs.length > 0}
    <section id="blogs-section" class="writing-section" aria-labelledby="writing-title">
        <div class="section-heading">
            <h2 id="writing-title" class="section-heading__title">Writing</h2>
            {#if blogs.length > 1}
                <a href="/blogs" class="section-link">
                    All writing <Icon name="arrow" size={17} />
                </a>
            {/if}
        </div>
        <div>
            {#each blogs as blog}<BlogRow {blog} featured />{/each}
        </div>
    </section>
{/if}

<style>
    .writing-section {
        margin-top: 4.5rem;
    }
</style>
