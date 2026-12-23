export const demos = {
    webby: {
        label: 'Storefront and point of sale',
        summary:
            'As co-founder and CTO at Webby, I work with my team on one inventory for two ways to sell. A purchase at the counter updates what customers can order online.',
        description:
            'From a branded online shop to the register where merchants take payments and track the day’s sales.',
        load: () => import('./commerce').then(({ commerce }) => commerce()),
    },
    'jm-repuestos': {
        label: 'Transmission study',
        summary:
            'A multilingual parts catalog for Bolivia. Drivers can search by part or vehicle, ask an AI assistant and find the nearest branch.',
        description:
            'A wireframe inspired by the transmission on the JM Repuestos site. Explore the gear clusters inside the housing.',
        load: () => import('./transmission').then(({ transmission }) => transmission),
    },
    'ai-2048': {
        label: 'The move to 2048 · v3 replay',
        result: '58% win rate',
        summary:
            'In my original benchmark, the policy alone never reached 2048. With depth-three expectimax search in C++, it reached the tile in 58 of 100 games.',
        description:
            'Nine recorded moves from a later run. On move 987, the agent slides down and merges two 1024 tiles in the first column.',
        load: () => import('./tiles').then(({ tiles }) => tiles),
    },
    'f1-ai': {
        label: 'Track 100 · Lap telemetry',
        result: '2.29 s faster per clean lap',
        summary:
            'I raised the speed threshold on straights during training. Across 50 matched pairs of clean laps, the driver got faster on average, but finished only 65 of 75 attempts, down from 72.',
        description:
            'Position and speed from a 42.28-second validation lap by the simulated driver. This circuit was separate from the timed comparison.',
        load: () => import('./lap').then(({ lap }) => lap),
    },
};

export type DemoId = keyof typeof demos;
export type DrawDemo = (context: CanvasRenderingContext2D, progress: number) => string;

export function hasDemo(id: string): id is DemoId {
    return Object.hasOwn(demos, id);
}
