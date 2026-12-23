import fragment from './nebula-lens.frag?raw';

const vertex = `#version 300 es
uniform float zoom;
out vec2 point;
void main() {
    // Scale the triangle inside a fixed canvas so the drawing buffer stays allocated.
    vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2.0 - 1.0;
    point = p * vec2(2.0, -2.0);
    gl_Position = vec4(p * zoom, 0.0, 1.0);
}`;

function createLens(canvas: HTMLCanvasElement, image: HTMLImageElement) {
    const gl = canvas.getContext('webgl2', { antialias: false, depth: false });
    if (!gl) return null;
    const program = gl.createProgram();
    if (!program) return null;
    for (const [type, source] of [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return null;
    }
    gl.useProgram(program);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const location = (name: string) => gl.getUniformLocation(program, name);
    const zoom = location('zoom');
    const center = location('center');
    const basis = location('basis');
    const viewport = location('viewport');
    const trail = location('trail[0]');
    const time = location('time');
    const openness = location('openness');
    let source = '';
    let lastSize = 0;

    return (
        box: DOMRect,
        x: number,
        y: number,
        maxRadius: number,
        radius: number,
        offsets: Float32Array,
        phase: number,
        amount: number
    ) => {
        if (source !== image.currentSrc) {
            // Reuse the decoded, full-color source of the CSS grayscale image.
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
            source = image.currentSrc;
        }

        // Undo the photo's animated transform, then its cover crop at 50% 46%.
        // The lens and the background sample the same star at the same moment.
        const { width, height } = box;
        const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
        const w = image.naturalWidth * scale;
        const h = image.naturalHeight * scale;
        const inverse = new DOMMatrixReadOnly(
            getComputedStyle(image).transform
        ).inverse();
        const local = inverse.transformPoint({ x: x - width / 2, y: y - height / 2 });
        gl.uniform1f(zoom, radius / maxRadius);
        gl.uniform2f(center, 0.5 + local.x / w, 0.46 + (local.y + 0.04 * height) / h);
        gl.uniform4f(viewport, x / width, y / height, radius / width, radius / height);
        gl.uniformMatrix2fv(basis, false, [
            (inverse.a * radius) / w,
            (inverse.b * radius) / h,
            (inverse.c * radius) / w,
            (inverse.d * radius) / h,
        ]);
        gl.uniform2fv(trail, offsets);
        gl.uniform1f(time, phase);
        gl.uniform1f(openness, amount);

        // Only rasterize the region occupied by the lens and its wake.
        const size = maxRadius * 4;
        const resolution = Math.min(1024, Math.round(size * devicePixelRatio));
        if (canvas.width !== resolution || canvas.height !== resolution) {
            canvas.width = canvas.height = resolution;
            gl.viewport(0, 0, resolution, resolution);
        }
        if (size !== lastSize) {
            canvas.style.width = canvas.style.height = size + 'px';
            lastSize = size;
        }
        canvas.style.transform = `translate3d(${x - size / 2}px, ${y - size / 2}px, 0)`;
        if (canvas.hidden) canvas.hidden = false;
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
}

// The host persists with Astro's router. Install one set of listeners for its lifetime.
export function attachNebulaLens(host: HTMLElement) {
    const image = host.querySelector('img');
    const canvas = host.querySelector('canvas');
    if (!image || !canvas) return;
    let draw: ReturnType<typeof createLens> | undefined;
    // The leading drop stays close to the cursor. The other three respond
    // progressively more slowly so a quick turn pulls a curved wake behind it.
    const drops = [44, 7.5, 3.6, 2.1].map((speed) => ({ x: 0, y: 0, speed }));
    const offsets = new Float32Array(6);
    const idleRadius = 22;
    const motion = getComputedStyle(host);
    const running = () => motion.getPropertyValue('--sky-motion').trim() === 'running';
    let frame = 0;
    let idleTimer = 0;
    let last = 0;
    let amount = 0;
    let expansion = 0;
    let pointer: {
        x: number;
        y: number;
        moved: number;
        touch: boolean;
        travel: number;
    } | null = null;

    const stop = () => {
        cancelAnimationFrame(frame);
        clearTimeout(idleTimer);
        frame = idleTimer = last = amount = expansion = 0;
        pointer = null;
        canvas.hidden = true;
        host.removeAttribute('data-soft-reveal');
    };

    const wake = () => {
        clearTimeout(idleTimer);
        idleTimer = 0;
        if (!frame) frame = requestAnimationFrame(animate);
    };

    const animate = (now: number) => {
        frame = 0;
        if (!running()) return stop();
        // A resting drop only follows the slow sky drift. Input wakes it immediately.
        if (pointer && now - pointer.moved > 900) idleTimer = window.setTimeout(wake, 180);
        else frame = requestAnimationFrame(animate);
        const box = host.getBoundingClientRect();
        const maxRadius = Math.round(
            Math.min(230, Math.max(104, box.width * 0.16), box.height * 0.28)
        );
        // Limit travel per frame, but let fades and contraction follow real elapsed time.
        const elapsed = Math.max(0, (now - last) / 1000);
        const dt = Math.min(elapsed, 0.05);
        last = now;
        if (
            pointer &&
            ((pointer.touch && now - pointer.moved > 480) ||
                pointer.y < box.top ||
                pointer.y > box.bottom ||
                pointer.x > box.right ||
                pointer.x < box.left)
        )
            pointer = null;
        amount += ((pointer ? 1 : 0) - amount) * (1 - Math.exp(-elapsed * (pointer ? 12 : 7)));
        if (!pointer && amount < 0.01) return stop();

        // Keep a small, fully colored drop at rest. A tap still opens the whole lens.
        if (pointer?.touch) {
            expansion = 1;
        } else if (pointer && pointer.travel > 0) {
            // Consume travel once per frame. Cap sudden jumps at 900 CSS pixels per second.
            const distance = Math.min(pointer.travel, dt * 900);
            pointer.travel = 0;
            expansion += (1 - expansion) * (1 - Math.exp(-distance / 48));
        } else if (pointer && now - pointer.moved > 75) {
            // Bridge short gaps between pointer events before contracting the wake.
            expansion *= Math.exp(-elapsed * 8);
        }
        const radius = idleRadius + (maxRadius - idleRadius) * expansion;

        if (!image.complete) return;
        if (!image.naturalWidth) return stop();
        if (draw === undefined) draw = createLens(canvas, image);

        const head = drops[0];
        const x = pointer ? pointer.x - box.left : head.x;
        const y = pointer ? pointer.y - box.top : head.y;
        for (const [i, drop] of drops.entries()) {
            const follow = 1 - Math.exp(-drop.speed * dt);
            drop.x += (x - drop.x) * follow;
            drop.y += (y - drop.y) * follow;
            if (!i) continue;
            // Keep each drop connected to the previous one, even on a sudden turn.
            const previous = drops[i - 1];
            const dx = drop.x - previous.x,
                dy = drop.y - previous.y;
            const limit = maxRadius * 0.49;
            const distance = Math.hypot(dx, dy);
            if (distance > limit) {
                drop.x = previous.x + (dx * limit) / distance;
                drop.y = previous.y + (dy * limit) / distance;
            }
            // Normalize to the full lens so the wake contracts with the leading drop.
            offsets[i * 2 - 2] = (drop.x - head.x) / maxRadius;
            offsets[i * 2 - 1] = (drop.y - head.y) / maxRadius;
        }
        if (draw) {
            draw(box, head.x, head.y, maxRadius, radius, offsets, now / 1000, amount);
        } else {
            const transform = getComputedStyle(image).transform;
            host.toggleAttribute('data-soft-reveal', true);
            host.style.setProperty('--soft-photo', `url("${image.currentSrc}")`);
            host.style.setProperty('--soft-transform', transform);
            host.style.setProperty('--spot', `${head.x}px ${head.y}px`);
            host.style.setProperty('--spread', `${radius * amount}px`);
        }
    };

    function move(event: PointerEvent) {
        if (!event.isPrimary || (!frame && !running())) return;
        const { clientX: x, clientY: y } = event;
        const touch = event.pointerType === 'touch';
        let travel = 0;
        if (!touch && pointer && !pointer.touch) {
            const distance = Math.hypot(x - pointer.x, y - pointer.y);
            if (!distance) return;
            travel = pointer.travel + distance;
        }
        const now = performance.now();
        pointer = { x, y, moved: now, touch, travel };
        if (idleTimer) return wake();
        if (frame) return;
        const box = host.getBoundingClientRect();
        for (const drop of drops) {
            drop.x = pointer.x - box.left;
            drop.y = pointer.y - box.top;
        }
        last = now;
        frame = requestAnimationFrame(animate);
    }

    function release() {
        pointer = null;
        if (idleTimer) wake();
    }
    document.addEventListener(
        'pointermove',
        (event) => {
            if (event.pointerType === 'touch') return;
            // Prioritize controls on first hover. A moving lens can still pass behind them.
            if (
                !frame && !idleTimer &&
                event.target instanceof Element &&
                event.target.closest('a, button')
            )
                return;
            move(event);
        },
        { passive: true }
    );
    // A tap on the sky gives a short glimpse without intercepting links or scrolling.
    document.addEventListener(
        'pointerdown',
        (event) => {
            if (event.pointerType !== 'touch' || !(event.target instanceof Element))
                return;
            if (event.target.closest('.hero') && !event.target.closest('a, button'))
                move(event);
        },
        { passive: true }
    );
    document.addEventListener('pointerout', (event) => {
        if (!event.relatedTarget && event.pointerType !== 'touch') release();
    });
    document.addEventListener('pointercancel', stop);
    document.addEventListener('keydown', release);
    window.addEventListener('blur', stop);
    document.addEventListener('visibilitychange', stop);
    document.addEventListener('astro:before-swap', stop);
    canvas.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
        draw = null;
        canvas.hidden = true;
    });
    canvas.addEventListener('webglcontextrestored', () => {
        draw = undefined;
        host.removeAttribute('data-soft-reveal');
    });
}
