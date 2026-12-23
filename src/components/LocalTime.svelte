<script lang="ts">
    import Icon from './subcomponents/Icon.svelte';
</script>

<local-time>
    <span class="day"><Icon name="sun" size={16} /></span>
    <span class="night"><Icon name="moon" size={15} /></span>
    <time title="Local time in Cochabamba"></time>
</local-time>

<style>
    local-time {
        display: inline-flex;
        align-items: center;
        gap: 0.48rem;
        line-height: 1;
        padding-left: 0.9rem;
        margin-left: 0.35rem;
        border-left: 1px solid #ffffff4d;
        font-variant-numeric: tabular-nums;
        letter-spacing: 0;
    }
    time { min-width: 5ch; }
    :global(local-time:not([data-period])) { visibility: hidden; }
    :global(local-time[data-period='night']) .day,
    :global(local-time:not([data-period='night'])) .night { display: none; }
    @media (scripting: none) {
        local-time { display: none; }
    }
</style>
