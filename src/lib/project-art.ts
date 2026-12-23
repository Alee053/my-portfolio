import { demos, hasDemo, type DrawDemo } from './demos';

function connect(host: HTMLElement) {
    const id = host.dataset.demo;
    const canvas = host.querySelector('canvas');
    if (!id || !hasDemo(id) || !canvas) return;
    const card = host.closest<HTMLElement>('.sky-card');
    const playback = host.querySelector<HTMLElement>('.playback');
    const range = playback?.querySelector('input');
    const toggle = playback?.querySelector('button');
    const output = playback?.querySelector('output');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const controller = new AbortController();
    const { signal } = controller;
    const duration = card ? 4600 : id === 'f1-ai' ? 14093 : 8100;
    const nav = document.querySelector<HTMLElement>('.navigation');
    const canPlay = () =>
        !motion.matches &&
        nav?.dataset.motion === 'on' &&
        !document.hidden &&
        !document.querySelector('dialog[open]');
    let context: CanvasRenderingContext2D | null = null;
    let render: DrawDemo | undefined;
    let progress = 0;
    let last = 0;
    let frame = 0;
    let timer = 0;
    let loading = false;
    let interacted = false;
    let visible = false;

    const paint = () => {
        if (!context || !render) return;
        const { width, height } = canvas;
        const scale = Math.min(width / 600, height / 340);
        context.resetTransform();
        const sky = context.createRadialGradient(
            width / 2,
            height / 2,
            0,
            width / 2,
            height / 2,
            width * 0.62
        );
        sky.addColorStop(0, '#213148');
        sky.addColorStop(1, '#070b12');
        context.fillStyle = sky;
        context.fillRect(0, 0, width, height);
        context.save();
        context.translate(width / 2 - 300 * scale, height / 2 - 170 * scale);
        context.scale(scale, scale);
        const label = render(context, progress);
        context.restore();
        if (range && output) {
            range.value = String(Math.round(progress * 1000));
            range.setAttribute('aria-valuetext', label);
            output.value = Math.round(progress * 100) + '%';
        }
    };

    const resize = new ResizeObserver(() => {
        const ratio = Math.min(2, devicePixelRatio);
        canvas.width = Math.round(canvas.clientWidth * ratio);
        canvas.height = Math.round(canvas.clientHeight * ratio);
        paint();
    });

    function pause() {
        clearTimeout(timer);
        cancelAnimationFrame(frame);
        frame = 0;
        host.removeAttribute('data-playing');
        toggle?.setAttribute(
            'aria-label',
            progress === 1 ? 'Replay preview' : 'Play preview'
        );
    }
    function reset() {
        pause();
        if (card) host.removeAttribute('data-show');
    }
    function tick(now: number) {
        if (now - last >= 1000 / 32) {
            progress = Math.min(1, progress + (now - last) / duration);
            last = now;
            paint();
        }
        if (progress >= 1) return pause();
        frame = requestAnimationFrame(tick);
    }
    function play() {
        if (frame || !visible || document.hidden) return;
        if (progress === 1 || card) progress = 0;
        last = performance.now();
        host.setAttribute('data-playing', '');
        toggle?.setAttribute('aria-label', 'Pause preview');
        frame = requestAnimationFrame(tick);
    }

    const hovering = () => card?.matches(':hover, :has(:focus-visible)');
    const reveal = async () => {
        if (loading) return;
        if (!render) {
            loading = true;
            try {
                render = await demos[id].load();
                if (signal.aborted) return;
                context = canvas.getContext('2d', { alpha: false });
                if (!context) return;
                resize.observe(canvas);
            } catch {
                // Offline or unavailable preview. Keep the original project image.
                return;
            } finally {
                loading = false;
            }
        }
        if (!context || (card && (!hovering() || !canPlay()))) return;
        if (canPlay() && !interacted && (card || progress < 1)) play();
        paint();
        host.setAttribute('data-show', '');
    };
    const visibility = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) reset();
        else if (playback || hovering()) void reveal();
    });
    visibility.observe(host);
    const syncMotion = () => {
        if (!canPlay()) return reset();
        // A deep link can finish loading the replay before the navbar has
        // restored the motion preference. Never undo a manual pause or seek.
        if (playback && render && context && !interacted && progress < 1) play();
    };
    const changes = new MutationObserver(syncMotion);
    if (nav) changes.observe(nav, { attributes: true, attributeFilter: ['data-motion'] });
    for (const dialog of document.querySelectorAll('dialog')) {
        changes.observe(dialog, { attributes: true, attributeFilter: ['open'] });
    }
    document.addEventListener('visibilitychange', syncMotion, { signal });
    motion.addEventListener('change', syncMotion, { signal });

    if (card) {
        const start = () => {
            if (!canPlay() || frame) return;
            clearTimeout(timer);
            timer = window.setTimeout(reveal, 170);
        };
        const leave = () => {
            if (!hovering()) reset();
        };
        card.addEventListener(
            'pointerenter',
            (event) => {
                if (event.pointerType !== 'touch') start();
            },
            { signal }
        );
        card.addEventListener('pointerleave', leave, { signal });
        card.addEventListener('focusin', start, { signal });
        card.addEventListener('focusout', () => queueMicrotask(leave), { signal });
    }
    toggle?.addEventListener(
        'click',
        () => {
            interacted = true;
            if (frame) pause();
            else play();
        },
        { signal }
    );
    range?.addEventListener(
        'input',
        () => {
            interacted = true;
            progress = Number(range.value) / 1000;
            pause();
            paint();
        },
        { signal }
    );
    return () => {
        controller.abort();
        reset();
        visibility.disconnect();
        resize.disconnect();
        changes.disconnect();
    };
}

class ProjectArt extends HTMLElement {
    private cleanup?: () => void;

    connectedCallback() {
        // Astro puts persisted elements (including the playback preference)
        // back in the new body immediately after attaching its children.
        queueMicrotask(() => {
            if (this.isConnected && !this.cleanup) this.cleanup = connect(this);
        });
    }

    disconnectedCallback() {
        this.cleanup?.();
        this.cleanup = undefined;
    }
}

customElements.define('project-art', ProjectArt);
