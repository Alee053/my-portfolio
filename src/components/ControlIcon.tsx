import { iconPath, type IconName } from '../lib/icons';

export function ControlIcon({ name }: { name: IconName }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18">
            <path
                {...iconPath(name)}
                fillRule="evenodd"
                strokeWidth={name === 'pause' ? 3 : 1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
