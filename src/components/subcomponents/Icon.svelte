<script lang="ts">
    import { iconPath, type IconName } from '../../lib/icons';
    export let name: IconName;
    export let size = 18;
</script>

<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path
        {...iconPath(name)}
        fill-rule="evenodd"
        stroke-width={name === 'pause' ? 3 : 1.8}
        stroke-linecap="round"
        stroke-linejoin="round"
    />
</svg>
