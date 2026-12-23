export function dialogTrigger(id: string) {
    return {
        command: 'show-modal',
        commandfor: id,
        'aria-haspopup': 'dialog' as const,
        onClick() {
            if ('commandForElement' in HTMLButtonElement.prototype) return;
            const panel = document.getElementById(id);
            if (panel instanceof HTMLDialogElement) panel.showModal();
        },
    };
}
