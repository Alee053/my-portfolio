import { useEffect, useState } from 'react';
import { GlassButton } from '../vendor/liquid-glass/glass-button';
import { GlassLayer } from '../vendor/liquid-glass/glass-layer';
import { ControlIcon } from './ControlIcon';
import '../styles/navigation.css';

const links = [
    { href: '/', label: 'Home' },
    { href: '/projects', label: 'Projects' },
    { href: '/blogs', label: 'Writing' },
];

const pauseKey = 'portfolio:paused';

function currentPage(path: string) {
    if (/^\/blogs?(\/|$)/.test(path)) return '/blogs';
    return path.replace(/\/$/, '') || '/';
}

function dialogTrigger(id: string) {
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

export default function Navbar({ initialPath }: { initialPath: string }) {
    const [page, setPage] = useState(currentPage(initialPath));
    const [motion, setMotion] = useState<boolean | null>(null);
    const [hover, setHover] = useState<number | null>(null);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
        const syncMotion = () => {
            let paused = false;
            try {
                paused = localStorage.getItem(pauseKey) === 'true';
            } catch {
                // Storage may be unavailable in a private browsing session.
            }
            setMotion(!preference.matches && !paused);
        };
        const syncScroll = () => setScrolled(window.scrollY > 24);
        const syncPath = () => {
            setPage(currentPage(window.location.pathname));
            setHover(null);
            syncScroll();
        };
        syncMotion();
        syncPath();
        preference.addEventListener('change', syncMotion);
        window.addEventListener('scroll', syncScroll, { passive: true });
        document.addEventListener('astro:page-load', syncPath);
        return () => {
            preference.removeEventListener('change', syncMotion);
            window.removeEventListener('scroll', syncScroll);
            document.removeEventListener('astro:page-load', syncPath);
        };
    }, []);

    function toggleMotion() {
        setMotion(!motion);
        try {
            if (motion) localStorage.setItem(pauseKey, 'true');
            else localStorage.removeItem(pauseKey);
        } catch {
            // The toggle still works for the current visit.
        }
    }

    const current = links.findIndex((link) => link.href === page);
    const index = hover ?? current;
    const tint = scrolled ? 0.8 : 0.6;
    const label = motion ? 'Pause background animation' : 'Play background animation';
    const pointAt = (position: number) => ({
        onPointerEnter: (event: React.PointerEvent) => {
            if (event.pointerType === 'mouse') setHover(position);
        },
        onFocus: () => setHover(position),
        onBlur: () => setHover(null),
    });

    return (
        <nav
            className="navigation"
            aria-label="Main navigation"
            data-motion={motion ? 'on' : 'off'}
            data-scrolled={scrolled}
        >
            <a className="identity" href="/" aria-label="Alejandro Castro’s home">
                <img src="/logo.svg" alt="" width="77" height="36" />
            </a>
            <div className="nav-track frost" onPointerLeave={() => setHover(null)}>
                <span
                    className="nav-lens"
                    aria-hidden="true"
                    data-index={index}
                    data-glass-host=""
                >
                    <GlassLayer
                        material="tinted"
                        pull={false}
                        swell={false}
                        pulse={index}
                    />
                </span>
                {links.map(({ href, label }, i) => (
                    <a
                        key={href}
                        href={href}
                        aria-current={current === i ? 'page' : undefined}
                        {...pointAt(i)}
                    >
                        {label}
                    </a>
                ))}
                <button type="button" {...dialogTrigger('about-modal')} {...pointAt(3)}>
                    About
                </button>
            </div>
            <div className="nav-actions">
                <GlassButton
                    aria-label={label}
                    title={label}
                    className="glass-control motion-toggle"
                    tint={tint}
                    pull={false}
                    onClick={toggleMotion}
                    tempo="quick"
                >
                    <ControlIcon name={motion ? 'pause' : 'play'} />
                </GlassButton>
                <GlassButton
                    asChild
                    className="glass-control contact"
                    pull={false}
                    tint={tint}
                >
                    <button
                        type="button"
                        {...dialogTrigger('contact-modal')}
                        aria-label="Contact"
                    >
                        <span className="contact-label">Contact</span>
                        <span className="contact-arrow">
                            <ControlIcon name="external" />
                        </span>
                        <span className="contact-mail">
                            <ControlIcon name="mail" />
                        </span>
                    </button>
                </GlassButton>
            </div>
        </nav>
    );
}
