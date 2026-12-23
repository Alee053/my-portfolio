import fragment from './nebula-lens.frag?raw';

const vertex = `#version 300 es
out vec2 point;
void main() {
    // A single triangle covers the canvas without a vertex buffer.
    vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2.0 - 1.0;
    point = p * vec2(2.0, -2.0);
    gl_Position = vec4(p, 0.0, 1.0);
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
        const size = radius * 4;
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
    const motion = getComputedStyle(host);
    const running = () => motion.getPropertyValue('--sky-motion').trim() === 'running';
    let frame = 0;
    let last = 0;
    let amount = 0;
    let pointer: { x: number; y: number; moved: number; expires: number } | null = null;

    const stop = () => {
        cancelAnimationFrame(frame);
        frame = last = amount = 0;
        pointer = null;
        canvas.hidden = true;
        host.removeAttribute('data-soft-reveal');
    };

    const animate = (now: number) => {
        if (!running()) return stop();
        frame = requestAnimationFrame(animate);
        // With a parked pointer, only the slow drift and ripples need updating.
        if (pointer && now - pointer.moved > 900 && now - last < 65) return;
        const box = host.getBoundingClientRect();
        const radius = Math.round(
            Math.min(230, Math.max(104, box.width * 0.16), box.height * 0.28)
        );
        const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
        last = now;
        if (
            pointer &&
            (now > pointer.expires ||
                pointer.y < box.top ||
                pointer.y > box.bottom ||
                pointer.x > box.right ||
                pointer.x < box.left)
        )
            pointer = null;
        amount += ((pointer ? 1 : 0) - amount) * (1 - Math.exp(-dt * (pointer ? 12 : 7)));
        if (!pointer && amount < 0.01) return stop();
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
            const limit = radius * 0.49;
            const distance = Math.hypot(dx, dy);
            if (distance > limit) {
                drop.x = previous.x + (dx * limit) / distance;
                drop.y = previous.y + (dy * limit) / distance;
            }
            offsets[i * 2 - 2] = (drop.x - head.x) / radius;
            offsets[i * 2 - 1] = (drop.y - head.y) / radius;
        }
        if (draw) {
            draw(box, head.x, head.y, radius, offsets, now / 1000, amount);
        } else {
            host.toggleAttribute('data-soft-reveal', true);
            host.style.setProperty('--spot', `${head.x}px ${head.y}px`);
            host.style.setProperty('--spread', `${radius * amount}px`);
        }
    };

    function move(event: PointerEvent) {
        if (!event.isPrimary || (!frame && !running())) return;
        const now = performance.now();
        pointer = {
            x: event.clientX,
            y: event.clientY,
            moved: now,
            expires: event.pointerType === 'touch' ? now + 480 : Infinity,
        };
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
    }
    document.addEventListener(
        'pointermove',
        (event) => {
            if (event.pointerType === 'touch') return;
            // Prioritize controls on first hover. A moving lens can still pass behind them.
            if (
                !frame &&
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
