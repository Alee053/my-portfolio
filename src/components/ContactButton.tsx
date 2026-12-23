import { dialogTrigger } from '../lib/dialog';
import { GlassButton } from '../vendor/liquid-glass/glass-button';
import { ControlIcon } from './ControlIcon';

export default function ContactButton() {
    return (
        <GlassButton asChild size="lg" tint={0.6} className="glass-control get-in-touch">
            <button type="button" {...dialogTrigger('contact-modal')}>
                Get in touch <ControlIcon name="mail" />
            </button>
        </GlassButton>
    );
}
