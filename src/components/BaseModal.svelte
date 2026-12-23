<script lang="ts">
    import { onMount } from 'svelte';
    import Icon from './subcomponents/Icon.svelte';

    export let id: string;
    export let title: string;

    export let onClose: (() => void) | undefined = undefined;

    let modal: HTMLDialogElement;
    let content: HTMLDivElement;

    function resetScroll(event: ToggleEvent) {
        // Reset while the scroll container still has a layout box.
        if (event.newState === 'closed') content.scrollTop = 0;
    }

    function handleBackdrop(event: MouseEvent) {
        if (event.target !== modal || 'closedBy' in HTMLDialogElement.prototype) return;
        const bounds = modal.getBoundingClientRect();
        if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
        ) {
            modal.close();
        }
    }

    onMount(() => {
        const close = () => modal.close();
        document.addEventListener('astro:before-swap', close);
        return () => document.removeEventListener('astro:before-swap', close);
    });
</script>

<dialog
    bind:this={modal}
    {id}
    class="modal-panel"
    aria-labelledby={`${id}-title`}
    closedby="any"
    onclick={handleBackdrop}
    onbeforetoggle={resetScroll}
    onclose={onClose}
>
    <div class="modal-bar">
        <h2 id={`${id}-title`}>{title}</h2>
        <form method="dialog">
            <button
                type="submit"
                aria-keyshortcuts="Escape"
                aria-label="Close"
                title="Close (Esc)"
                class="modal-close frost"
            >
                <Icon name="close" size={19} />
            </button>
        </form>
    </div>
    <div class="modal-content" bind:this={content}>
        <slot />
    </div>
</dialog>

<style>
    .modal-panel {
        --pad: clamp(1.25rem, 4vw, 2.25rem);
        position: fixed;
        inset: 0;
        width: min(36rem, 100% - 2rem);
        max-width: none;
        max-height: min(88dvh, 52rem);
        margin: auto;
        border-radius: 2rem;
        border: 1px solid #ffffff30;
        border-top-color: #ffffff54;
        background: linear-gradient(125deg, #ffffff0d, #ffffff03 65%), #141414d9;
        backdrop-filter: blur(32px);
        padding: 0;
        color: var(--ink-text);
        box-shadow:
            var(--glass-edge),
            0 2rem 6rem #0008;
        overflow: clip;
    }
    .modal-panel[open] {
        display: flex;
        flex-direction: column;
    }
    .modal-panel::backdrop {
        background: #0606068c;
        backdrop-filter: blur(12px);
    }
    .modal-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding: 1.375rem calc(var(--pad) - 0.25rem) 1.2rem var(--pad);
    }
    .modal-close {
        display: grid;
        place-items: center;
        width: 2.75rem;
        height: 2.75rem;
        border-radius: 50%;
    }
    .modal-close:hover {
        background-color: #ffffff26;
    }
    .modal-content {
        min-height: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: 0 var(--pad) var(--pad);
        font-size: 1rem;
        line-height: 1.65;
    }
    h2 {
        font: 640 clamp(1.75rem, 7.5vw, 2.375rem)/1.15 var(--font-display);
        letter-spacing: -0.055em;
    }
    @media (prefers-reduced-motion: no-preference) {
        .modal-panel[open] {
            animation: enter 380ms cubic-bezier(0.2, 1.34, 0.37, 1);
        }
        @keyframes enter {
            from {
                opacity: 0;
                transform: translateY(12px) scale(0.94);
            }
        }
    }
</style>
