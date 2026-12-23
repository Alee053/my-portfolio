export function trackReading() {
    const article = document.querySelector<HTMLElement>('.article-content');
    const progress = document.querySelector<HTMLElement>('.reading-progress');
    const header = document.querySelector<HTMLElement>('.site-header');
    if (!article || !progress || !header) return;

    const headings = [...article.querySelectorAll<HTMLElement>('h2[id], h3[id], h4[id]')];
    const links = [...document.querySelectorAll<HTMLAnchorElement>('.article-toc__link')];
    const sidebar = document.querySelector<HTMLElement>('.article-toc--desktop');
    let positions: number[] = [];
    let start = 0;
    let length = 1;
    let offset = 0;
    let frame = 0;
    let current = '';

    const update = () => {
        frame = 0;
        const fraction = Math.min(1, Math.max(0, (scrollY - start) / length));
        progress.style.transform = `scaleX(${fraction})`;

        const next = positions.findIndex((top) => top > scrollY + offset);
        const index =
            next < 0 || fraction === 1 ? headings.length - 1 : Math.max(0, next - 1);
        const id = headings[index]?.id;
        if (!id || current === id) return;
        current = id;
        for (const link of links) {
            if (decodeURIComponent(link.hash.slice(1)) !== id) {
                link.removeAttribute('aria-current');
                continue;
            }
            link.setAttribute('aria-current', 'location');
            if (
                sidebar?.contains(link) &&
                sidebar.clientHeight &&
                !sidebar.matches(':focus-within')
            ) {
                const y =
                    link.getBoundingClientRect().top - sidebar.getBoundingClientRect().top;
                if (y < 0 || y + link.offsetHeight > sidebar.clientHeight) {
                    sidebar.scrollTop += y - sidebar.clientHeight / 2;
                }
            }
        }
    };

    const measure = () => {
        const box = article.getBoundingClientRect();
        offset = header.offsetHeight + 48;
        start = box.top + scrollY - offset;
        length = Math.max(1, box.height - innerHeight + offset);
        positions = headings.map((h) => h.getBoundingClientRect().top + scrollY);
        schedule();
    };
    const schedule = () => {
        if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(article);
    observer.observe(document.body);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', schedule, { passive: true });
    measure();

    return () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        window.removeEventListener('resize', measure);
        window.removeEventListener('scroll', schedule);
    };
}
