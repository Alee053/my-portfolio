<script lang="ts">
    import BaseModal from './BaseModal.svelte';
    import Icon from './subcomponents/Icon.svelte';
    import { SITE } from '../lib/site';

    const profiles = [
        { label: 'GitHub', icon: 'github', url: SITE.github },
        { label: 'LinkedIn', icon: 'linkedin', url: SITE.linkedin },
    ] as const;

    let feedback = '';
    async function copyEmail() {
        try {
            await navigator.clipboard.writeText(SITE.email);
            feedback = 'Email address copied.';
        } catch {
            feedback = 'Select the email address to copy it manually.';
        }
    }
</script>

<BaseModal title="Contact" id="contact-modal" onClose={() => (feedback = '')}>
    <p>Email me about a project or find me on GitHub and LinkedIn.</p>
    <div class="email">
        <a href={`mailto:${SITE.email}`}>
            {SITE.email}
            <Icon name="external" size={16} />
        </a>
        <button type="button" onclick={copyEmail} aria-label="Copy email address"
            >Copy</button
        >
    </div>
    <p class="feedback" role="status">{feedback}</p>
    {#each profiles as profile}
        <a class="profile" href={profile.url} target="_blank" rel="noopener noreferrer">
            <Icon name={profile.icon} size={21} />
            <span>{profile.label}</span>
            <Icon name="external" />
        </a>
    {/each}
    <p class="location">
        <Icon name="pin" size={16} /> Cochabamba, Bolivia · UTC−4
    </p>
</BaseModal>

<style>
    p {
        color: var(--ink-muted);
    }
    .email,
    a,
    .location {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }
    .email {
        justify-content: space-between;
        flex-wrap: wrap;
        margin-top: 1.25rem;
        padding-bottom: 0.375rem;
        border-bottom: 1px solid var(--ink-control-line);
        color: var(--ink-accent);
        font: 500 clamp(0.8125rem, 3.8vw, 1rem) var(--font-sans);
    }
    .email a {
        gap: 0.3rem;
        min-height: 2.75rem;
        overflow-wrap: anywhere;
    }
    .email a:hover {
        text-decoration: underline;
        text-underline-offset: 4px;
    }
    button {
        min-height: 2.75rem;
        min-width: 2.75rem;
        border-radius: 999px;
        background: #fff1;
        padding-inline: 0.875rem;
        color: var(--ink-muted);
        font-size: 0.8125rem;
    }
    @media (max-width: 22rem) {
        .email {
            gap: 0.25rem;
        }
        .email :global(svg) {
            display: none;
        }
    }
    button:hover {
        background: #fff2;
    }
    button:hover,
    .profile:hover {
        text-decoration: underline;
        color: var(--ink-accent);
    }
    @media (scripting: none) {
        button,
        .feedback {
            display: none;
        }
    }
    .feedback {
        min-height: 2rem;
        font-size: 0.875rem;
    }
    .profile {
        min-height: 3.75rem;
        border-top: 1px solid var(--ink-line);
        font-weight: 550;
    }
    .profile span {
        flex: 1;
    }
    .location {
        flex-wrap: wrap;
        margin-top: 1rem;
        padding-top: 1.5rem;
        border-top: 1px solid var(--ink-line);
        font: 0.8125rem var(--font-sans);
    }
</style>
