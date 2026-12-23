#version 300 es
precision highp float;

uniform sampler2D photo;
uniform vec2 center;
uniform mat2 basis;
uniform vec4 viewport;
uniform vec2 trail[3];
uniform float time;
uniform float openness;
in vec2 point;
out vec4 color;

// Smooth union keeps the moving drops joined by a soft neck.
float joinDrops(float a, float b, float width) {
    float h = max(width - abs(a - b), 0.0) / width;
    return min(a, b) - h * h * width * 0.25;
}

float surface(vec2 p) {
    vec2 q = p + 0.071 * sin(3.2 * p.yx + vec2(0.73, -0.91) * time)
               + 0.041 * cos(4.7 * p + 1.8 * p.yx + time);
    float d = length(q) - 0.88;
    d = joinDrops(d, length(q - trail[0]) - 0.71, 0.40);
    d = joinDrops(d, length(q - trail[1]) - 0.46, 0.38);
    d = joinDrops(d, length(q - trail[2]) - 0.24, 0.27);
    return d;
}

void main() {
    // One unit is the current radius. Coordinates grow downwards, like CSS.
    float d = surface(point) + 0.56 * (1.0 - openness);
    vec2 gradient = vec2(dFdx(d), -dFdy(d));
    if (d > 0.16) discard;

    // Refract the photograph most strongly at the curved edge of the lens.
    vec2 normal = normalize(gradient + 0.000001);
    float bevel = exp(-70.0 * (d + 0.065) * (d + 0.065));
    vec2 refracted = point * 0.98 - normal * bevel * 0.05;
    vec3 rgb = texture(photo, center + basis * refracted).rgb;
    const vec3 weights = vec3(0.2126, 0.7152, 0.0722);
    float luma = dot(rgb, weights);
    rgb = max(mix(vec3(luma), rgb, 1.4) - 0.018, 0.0);

    float light = dot(normal, vec2(-0.6, -0.8));
    float glint = pow(max(light, 0.0), 6.0) + 0.6 * pow(max(-light, 0.0), 12.0);
    // Keep the glint smooth even when the resting drop is just a few pixels wide.
    float rimWidth = max(0.010, 1.25 * length(gradient));
    float rim = 1.0 - smoothstep(0.001, rimWidth, abs(d + 0.018));
    rgb += (0.064 * bevel + 0.72 * rim) * (0.12 + glint);

    // Match the vignette behind the type, preserving brighter detail at the edges.
    vec2 pos = viewport.xy + viewport.zw * point;
    float dist = length((pos - vec2(0.5, 0.39)) * vec2(0.9, 1.8));
    float edge = smoothstep(0.39, 0.58, dist);
    rgb *= mix(0.43, 1.14, edge);
    float limit = mix(0.34, 0.96, edge);
    float exposure = dot(rgb * rgb, weights) / (limit * limit);
    rgb *= inversesqrt(sqrt(1.0 + exposure * exposure));
    float coverage = openness * (1.0 - smoothstep(-0.14, 0.13, d));
    color = vec4(rgb * coverage, coverage);
}
