const localClock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/La_Paz',
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
});

let timer: number;

function refreshClocks() {
    clearTimeout(timer);
    const clocks = document.querySelectorAll<HTMLTimeElement>('local-time time');
    if (document.hidden || !clocks.length) return;

    const now = new Date();
    const text = localClock.format(now);
    const hour = Number(text.slice(0, 2));
    for (const clock of clocks) {
        clock.dateTime = text;
        clock.textContent = text;
        clock.parentElement?.setAttribute(
            'data-period',
            hour >= 6 && hour < 18 ? 'day' : 'night'
        );
    }
    timer = window.setTimeout(refreshClocks, 60_000 - (now.getTime() % 60_000));
}

refreshClocks();
document.addEventListener('visibilitychange', refreshClocks);
document.addEventListener('astro:after-swap', refreshClocks);
