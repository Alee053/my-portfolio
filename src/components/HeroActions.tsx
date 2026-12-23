import { SITE } from '../lib/site';
import { GlassButton } from '../vendor/liquid-glass/glass-button';
import { ControlIcon } from './ControlIcon';

const profiles = [
    { label: 'GitHub', icon: 'github', url: SITE.github },
    { label: 'LinkedIn', icon: 'linkedin', url: SITE.linkedin },
    { label: 'Email Alejandro', icon: 'mail', url: `mailto:${SITE.email}` },
] as const;

export default function HeroActions() {
    return (
        <div className="hero-actions">
            <GlassButton
                asChild
                size="lg"
                material="tinted"
                className="glass-control primary"
                icon={<ControlIcon name="down" />}
            >
                <a href="#projects-section">View work</a>
            </GlassButton>
            {profiles.map(({ label, icon, url }) => (
                <GlassButton
                    key={icon}
                    asChild
                    size="lg"
                    className="glass-control social"
                >
                    <a
                        href={url}
                        aria-label={label}
                        title={label}
                        target={icon === 'mail' ? undefined : '_blank'}
                        rel={icon === 'mail' ? undefined : 'noopener noreferrer'}
                    >
                        <ControlIcon name={icon} />
                    </a>
                </GlassButton>
            ))}
        </div>
    );
}
