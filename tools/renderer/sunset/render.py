"""Offline coastal chase, for the reel in the contact section.

Run in this folder with NumPy, ModernGL (EGL) and FFmpeg. Only the two
encoded previews are used on the website. All mesh dimensions are in metres.
"""

from pathlib import Path
from math import sin, cos, pi, atan, tan, radians, sqrt
import argparse
import random
import subprocess
import time
import numpy as np
import moderngl as gl

ROOT = Path(__file__).resolve().parent
V = lambda *args: np.array(args, dtype="f")
X, Y, Z = V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)
TAU = pi * 2
I = np.eye(4, dtype="f")


def unit(a):
    return a / max(1e-8, np.linalg.norm(a))


def transform(pos, yaw=0.0, scale=1.0):
    m = I.copy()
    c, s = scale * cos(yaw), scale * sin(yaw)
    m[:3, :3] = [[c, 0, s], [0, scale, 0], [-s, 0, c]]
    m[:3, 3] = pos
    return m


def camera(eye, target, angle, bank):
    f = unit(target - eye)
    r = unit(np.cross(f, Y))
    u = np.cross(r, f)
    inv = np.array([r * cos(bank) + u * sin(bank), u * cos(bank) - r * sin(bank), -f])
    view = I.copy()
    view[:3, :3] = inv
    view[:3, 3] = -inv @ eye
    foc = 1 / tan(radians(angle) * 0.5)
    proj = V(
        [foc, 0, 0, 0], [0, foc * 2.4, 0, 0], [0, 0, -1.00012, -0.16001], [0, 0, -1, 0]
    )
    return proj @ view


class Mesh:
    def __init__(self):
        self.data = []

    def quad(self, points, material, rgb, normals=None):
        a, b, c, d = points
        if normals is None:
            n = unit(np.cross(b - a, d - a))
            normals = [n] * 4
        verts = [(*v, *n, material, *rgb) for v, n in zip(points, normals)]
        self.data.extend(verts[i] for i in (0, 1, 2, 0, 2, 3))

    def box(self, center, size, mat=0, col=(0.2, 0.14, 0.25), axes=(X, Y, Z)):
        p = np.array(center)
        a, b, c = [u * w * 0.5 for u, w in zip(axes, size)]
        for i, j, k in ((a, b, c), (b, c, a), (c, a, b)):
            for n in (-1, 1):
                o = p + n * i
                self.quad(
                    [o - j - k, o + j - k, o + j + k, o - j + k],
                    mat,
                    col,
                    [unit(n * i)] * 4,
                )

    def tube(
        self, a, b, ra, mat=0, col=(0.09, 0.05, 0.12), rb=None, count=7, cap=False
    ):
        a, b = np.array(a), np.array(b)
        rb = ra if rb is None else rb
        u = unit(b - a)
        v = unit(np.cross(u, X if abs(u[0]) < 0.85 else Y))
        w = np.cross(u, v)
        old = v
        for n in range(1, count + 1):
            t = TAU * n / count
            new = v * cos(t) + w * sin(t)
            self.quad(
                [a + ra * old, a + ra * new, b + rb * new, b + rb * old],
                mat,
                col,
                [old, new, new, old],
            )
            if cap:
                for p, r, h in ((a, ra, -u), (b, rb, u)):
                    self.quad([p, p + old * r, p + new * r, p], mat, col, [h] * 4)
            old = new

    def hull(self, sections, mat=1, color=(1.0, 0.04, 0.08)):
        # Interpolate normals along the curved longitudinal body panels.
        points = np.array(sections)
        for i in range(points.shape[0] - 1):
            for j in range(points.shape[1] - 1):
                ps, ns = [], []
                for k, h in [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]:
                    v = (
                        points[min(k + 1, len(points) - 1), h]
                        - points[max(k - 1, 0), h]
                    )
                    w = points[k, j + 1] - points[k, j]
                    ps.append(points[k, h])
                    ns.append(unit(np.cross(v, w)))
                self.quad(ps, mat, color, ns)

    def upload(self, ctx, program):
        raw = np.asarray(self.data, dtype="f")
        return ctx.vertex_array(
            program,
            [
                (
                    ctx.buffer(raw),
                    "3f 3f 1f 3f",
                    "in_pos",
                    "in_normal",
                    "in_mat",
                    "in_color",
                )
            ],
        )


INK = (0.045, 0.026, 0.08)
STEEL = (0.46, 0.385, 0.48)
HOT = (1.0, 0.042, 0.095)
PINK = (1.0, 0.085, 0.17)


def coupe(body=HOT):
    m = Mesh()
    # Body shell, bevelled haunches and rocker panels. +Z is rearward.
    stations = [
        (-2.24, 0.83, 0.46, 0.485),
        (-2.14, 0.93, 0.54, 0.56),
        (-1.85, 0.984, 0.635, 0.71),
        (-1.5, 1.00, 0.69, 0.776),
        (-1.12, 0.975, 0.72, 0.756),
        (-0.72, 0.946, 0.734, 0.752),
        (-0.1, 0.957, 0.75, 0.766),
        (0.48, 0.99, 0.768, 0.795),
        (1.1, 1.032, 0.812, 0.87),
        (1.55, 1.036, 0.813, 0.862),
        (1.94, 1.01, 0.807, 0.818),
        (2.13, 0.98, 0.797, 0.8),
        (2.19, 0.93, 0.742, 0.751),
    ]
    for side in [-1, 1]:
        curved = []
        for z, w, h, b in stations:
            curved.append(
                [
                    V(side * x, y, z)
                    for x, y in [
                        (0, h),
                        (0.59 * w, h),
                        (0.835 * w, b),
                        (0.929 * w, b - 0.01),
                        (0.989 * w, b - 0.059),
                        (w, b - 0.145),
                        (w - 0.023, 0.4),
                        (w - 0.043, 0.29),
                        (w - 0.12, 0.183),
                        (0.0, 0.18),
                    ]
                ]
            )
        m.hull(curved, 1, body)
        # Cab and angular flying buttresses.
        roof = [
            (-1.16, 0.71, 0.725, 0.705),
            (-0.98, 0.877, 0.72, 0.701),
            (-0.33, 1.18, 0.67, 0.574),
            (-0.18, 1.203, 0.67, 0.568),
            (0.40, 1.202, 0.68, 0.573),
            (0.54, 1.178, 0.704, 0.58),
            (1.27, 0.855, 0.755, 0.7),
            (1.44, 0.79, 0.76, 0.71),
        ]
        rows = []
        for z, h, w, r in roof:
            rows.append(
                [
                    V(side * x, y, z)
                    for x, y in [
                        (0, h),
                        (r, h - 0.007),
                        (r + 0.042, h - 0.034),
                        (w + 0.034, 0.78),
                        (w + 0.08, 0.732),
                    ]
                ]
            )
        m.hull(rows, 1, body)
        for j in [1, 5]:
            a = rows[j]
            b = rows[j + 1]
            m.quad(
                [
                    a[0] + Y * 0.007,
                    a[1] + Y * 0.007,
                    b[1] + Y * 0.007,
                    b[0] + Y * 0.007,
                ],
                2,
                INK,
            )
        for j in [2, 3, 4, 5]:
            a, b = rows[j], rows[j + 1]
            m.quad(
                [
                    a[2] + side * X * 0.005,
                    a[3] + side * X * 0.017,
                    b[3] + side * X * 0.017,
                    b[2] + side * X * 0.005,
                ],
                2,
                INK,
            )
        m.tube(V(0.806 * side, 0.77, 0.415), V(0.625 * side, 1.17, 0.41), 0.023, 4, INK)
        for j in range(6):
            z = 0.586 + j * 0.11
            m.box(
                (0.0, 1.162 - j * 0.048, z), (1.171 + j * 0.031, 0.021, 0.072), 4, INK
            )
        m.box((side * 0.985, 0.204, -0.04), (0.069, 0.092, 2.14), 4, INK)
        m.box((side * 0.991, 0.274, -0.06), (0.03, 0.017, 2.04), 1, body)
        # Deep side scoops and horizontal slats.
        for k in range(4):
            m.tube(
                V(side * 0.963, 0.426 + k * 0.054, -0.99),
                V(side * 1.009, 0.413 + k * 0.063, 0.98),
                0.017,
                4,
                INK,
                count=5,
            )
        m.box((side * 0.986, 0.704, 0.27), (0.017, 0.024, 0.155), 3, STEEL)
        # Side mirrors and slim chrome stalks.
        m.tube(
            V(0.802 * side, 0.792, -0.66), V(1.02 * side, 0.895, -0.72), 0.025, 4, INK
        )
        m.box((1.052 * side, 0.915, -0.715), (0.19, 0.089, 0.129), 1, body)
        m.box((1.049 * side, 0.913, -0.646), (0.148, 0.061, 0.009), 2, INK)
        # Fender arches, tires, inset alloy and concentric rims.
        for z in (-1.465, 1.411):
            cx = (1.038 if z > 0 else 0.999) * side
            hub = V(cx, 0.348, z)
            m.tube(
                hub - X * side * 0.027,
                hub + X * side * 0.018,
                0.387,
                4,
                INK,
                count=40,
                cap=True,
            )
            for k in range(26):
                a = pi * k / 26
                b = pi * (k + 1) / 26
                m.tube(
                    hub + V(0.016 * side, 0.382 * sin(a), 0.382 * cos(a)),
                    hub + V(0.016 * side, 0.382 * sin(b), 0.382 * cos(b)),
                    0.021,
                    1,
                    body,
                    count=5,
                )
            m.tube(
                hub - X * side * 0.26,
                hub + X * side * 0.025,
                0.345,
                4,
                INK,
                count=36,
                cap=True,
            )
            for offset, rad, mat, col in [
                (0.029, 0.27, 3, STEEL),
                (0.032, 0.243, 4, INK),
                (0.034, 0.193, 3, (0.28, 0.24, 0.29)),
                (0.036, 0.137, 4, INK),
                (0.04, 0.067, 3, STEEL),
            ]:
                m.tube(
                    hub + side * 0.022 * X,
                    hub + side * offset * X,
                    rad,
                    mat,
                    col,
                    count=28,
                    cap=True,
                )
            for k in range(7):
                a = TAU * k / 7
                m.tube(
                    hub + X * side * 0.041,
                    hub + V(0.042 * side, 0.237 * cos(a), 0.237 * sin(a)),
                    0.016,
                    3,
                    STEEL,
                    count=4,
                )
        m.box((0.618 * side, 0.553, -2.15), (0.39, 0.045, 0.13), 5, (2.0, 1.82, 0.83))
    # Rear fascia, long red light bars, glass reflectors, vents, splitter.
    m.box((0, 0.589, 2.174), (1.893, 0.239, 0.048), 4, INK)
    m.box((0, 0.419, 2.173), (1.916, 0.094, 0.07), 1, body)
    m.box((0, 0.308, 2.099), (1.78, 0.172, 0.18), 4, INK)
    m.box((0, 0.196, 2.09), (1.90, 0.045, 0.255), 3, INK)
    for k in range(-5, 6):
        m.box((k * 0.146, 0.215, 2.157), (0.022, 0.114, 0.196), 4, INK)
    for i in range(5):
        m.box(
            (0, 0.52 + i * 0.036, 2.202),
            (0.693, 0.012, 0.012),
            3,
            (0.125, 0.075, 0.125),
        )
    for side in (-1, 1):
        for k in range(3):
            m.box(
                (side * 0.636, 0.523 + 0.063 * k, 2.205),
                (0.545, 0.043, 0.015),
                6,
                (1.8, 0.008, 0.015),
            )
            m.box(
                (side * 0.636, 0.528 + 0.063 * k, 2.214),
                (0.529, 0.014, 0.009),
                6,
                (2.1, 0.42, 0.21),
            )
        m.box(
            (side * 0.931, 0.588, 2.202), (0.018, 0.153, 0.021), 6, (1.2, 0.013, 0.03)
        )
        for h in [0.575, 0.733]:
            p = V(h * side, 0.293, 2.204)
            m.tube(p - Z * 0.095, p + Z * 0.079, 0.071, 3, STEEL, count=16, cap=True)
            m.tube(p + Z * 0.079, p + Z * 0.081, 0.053, 4, INK, count=16, cap=True)
        m.box((side * 0.71, 0.816, 1.987), (0.061, 0.105, 0.165), 4, INK)
    m.box((0, 0.871, 2.015), (1.955, 0.049, 0.195), 1, body)
    m.box((0, 0.865, 2.114), (1.933, 0.011, 0.009), 3, STEEL)
    for i in range(6):
        m.box((0, 0.827, 1.41 + i * 0.073), (1.22, 0.024, 0.041), 4, INK)
    # Bespoke plate.
    m.box((0, 0.353, 2.22), (0.489, 0.194, 0.028), 3, STEEL)
    m.box((0, 0.353, 2.24), (0.464, 0.172, 0.018), 4, (0.045, 0.036, 0.092))
    font = [
        "111 111 111 101",
        "010 100 010 101",
        "010 111 010 010",
        "010 100 010 101",
        "111 100 111 101",
    ]
    for j, line in enumerate(font):
        for i, bit in enumerate(line):
            if bit == "1":
                m.box(
                    ((i - 7) * 0.024, 0.353 + (2 - j) * 0.024, 2.254),
                    (0.023, 0.024, 0.012),
                    5,
                    (1.0, 0.78, 0.48),
                )
    return m


def roadx(s):
    return 5.4 * sin(s * 0.029 - 0.35)


def drive(s, lane=0, slip=0):
    return transform(
        V(roadx(s) + lane, 0, -s), -atan(0.1566 * cos(0.029 * s - 0.35)) + slip
    )


def palms(mesh, pos, height, rng):
    lean = rng.uniform(-0.18, 0.18)
    p = pos
    for j in range(4):
        n = (j + 1) / 4
        tip = pos + V(lean * height * n * (2 - n), height * n, 0)
        mesh.tube(
            p,
            tip,
            0.24 - 0.028 * j,
            10,
            (0.105, 0.039, 0.106),
            0.21 - 0.028 * j,
            count=6,
        )
        p = tip
    for leaf in range(15):
        angle = TAU * (leaf / 15 + rng.uniform(0, 0.038))
        d = V(cos(angle), 0, sin(angle))
        across = V(-sin(angle), 0, cos(angle))
        length = rng.uniform(2.35, 4.23)
        up = rng.uniform(0.7, 1.9)
        droop = rng.uniform(1.2, 2.4)
        tint = rng.choice(
            [(0.061, 0.018, 0.11), (0.106, 0.021, 0.133), (0.18, 0.042, 0.117)]
        )

        def frond(t):
            return tip + length * (d * t + Y * (up * t - droop * t * t) * 0.75)

        for j in range(7):
            k = j / 7
            a, b = frond(k), frond(k + 1 / 7)
            for side in [-1, 1]:
                u = side * across - 0.8 * Y
                m = 0.095 + 0.31 * sin(pi * k) ** 0.8
                mesh.quad([a, b, b + u * m * 0.62 + d * 0.17, a + u * m], 10, tint)
                if j > 0:
                    mesh.quad(
                        [
                            a,
                            a + d * 0.20,
                            a + d * 0.58 + u * m * 1.3,
                            a + d * 0.42 + u * m * 1.28,
                        ],
                        10,
                        tint,
                    )


def boulevard():
    m = Mesh()
    rng = random.Random(517)
    for s in range(-36, 451, 3):

        def strip(x1, x2, h, mat, tint):
            m.quad(
                [
                    V(roadx(t) + x, h, -t)
                    for x, t in [(x1, s), (x2, s), (x2, s + 3), (x1, s + 3)]
                ],
                mat,
                tint,
            )

        strip(-7, 7, 0, 7, INK)
        strip(-140, -6.96, -0.07, 0, INK)
        for side in [-1, 1]:
            p = V(roadx(s) + side * 6.92, 0, -s)
            q = V(roadx(s + 3) + side * 6.92, 0, -s - 3)
            m.tube(p + Y * 0.55, q + Y * 0.55, 0.088, 3, STEEL)
            m.tube(p + Y * 0.39, q + Y * 0.39, 0.038, 3, INK)
            m.tube(p, p + Y * 0.59, 0.067, 3, INK, count=4)
            m.tube(
                p + Y * 0.59,
                p + Y * 0.64,
                0.077,
                5,
                (1.3, 0.42, 0.085),
                count=4,
                cap=True,
            )
            if side == 1:
                strip(6.65, 7.2, 0.06, 0, STEEL)
    for i in range(-2, 22):
        s = i * 16
        p = V(roadx(s) - 8.7, 0, -s)
        palms(m, p, rng.uniform(7, 13), rng)
        if i in [0, 3, 6, 7, 10, 13, 18]:
            s += 8
            palms(m, V(roadx(s) + 8.6, -1.5, -s), rng.uniform(8, 12), rng)
    for side in [-1, 1]:
        for i in range(-1, 14):
            s = i * 27 + side * 6
            p = V(roadx(s) + side * 6.99, 0, -s)
            m.tube(p, p + Y * 6.85, 0.092, 3, INK, 0.045)
            m.tube(p + Y * 6.85, p + Y * 7.5 - side * X * 1.3, 0.042, 3, INK)
            m.box(p + Y * 7.5 - side * X * 1.73, (1.1, 0.12, 0.36), 4, INK)
            m.box(
                p + Y * 7.435 - side * X * 1.73,
                (1.05, 0.047, 0.327),
                5,
                (2.68, 1.71, 0.78),
            )
    # Ocean level below the causeway.
    m.quad(
        [
            V(-600, -1.65, 130),
            V(900, -1.65, 130),
            V(900, -1.65, -1100),
            V(-600, -1.65, -1100),
        ],
        8,
        INK,
    )

    def tower(x, z, w, h, depth):
        shade = rng.choice(
            [
                (0.35, 0.14, 0.33),
                (0.14, 0.104, 0.25),
                (0.35, 0.19, 0.34),
                (0.28, 0.13, 0.3),
                (0.53, 0.25, 0.34),
            ]
        )
        m.box((x, h / 2 - 1, z), (w, h + 2, depth), 9, shade)
        if h > 55:
            m.box((x, h + 1, z), (w * 0.8, 2.8, depth * 0.78), 9, shade)
            for k in [-1, 1]:
                m.box(
                    (x + k * (w / 2 - 0.25), h * 0.78, z + depth * 0.5 + 0.01),
                    (0.32, h * 0.42, 0.2),
                    5,
                    (1.7, 0.36, 0.33),
                )
            m.tube(V(x, h, z), V(x, h * 1.13, z), 0.24, 0, INK)
            m.box((x, h * 1.13, z), (0.63, 1.0, 0.63), 5, (2.6, 0.23, 0.37))

    for i in range(25):
        s = i * 16
        tower(-32 + rng.uniform(-6, 8), -s, 14, rng.uniform(7, 30), 14)
    for i in range(124):
        x = rng.uniform(-338, 410)
        z = -rng.uniform(333, 530)
        tower(
            x,
            z,
            rng.uniform(13, 32),
            rng.uniform(25, 130) * (0.45 + 0.53 * abs(cos(0.018 * x))),
            rng.uniform(12, 31),
        )
    for i in range(31):
        tower(
            rng.uniform(140, 300),
            -rng.uniform(180, 310),
            rng.uniform(15, 27),
            rng.uniform(12, 42),
            19,
        )
    return m


def helicopter():
    m = Mesh()
    # Rounded passenger cabin, tail boom, tail fin and undercarriage.
    m.tube(V(0, 0.2, -2.56), V(0, 0, -1.1), 0.34, 4, INK, 1.16, 12, True)
    m.tube(V(0, 0, -1.1), V(0, 0, 1.45), 1.16, 4, INK, 0.96, 12)
    m.tube(V(0, 0, 1.45), V(0, 0.24, 2.42), 0.96, 4, INK, 0.43, 12, True)
    m.tube(V(0, 0.19, 1.7), V(0, 0.77, 7.6), 0.49, 4, INK, 0.128, 8)
    m.tube(V(0, 0.77, 7.2), V(0, 2.18, 7.8), 0.34, 4, INK, 0.14, 6)
    m.tube(Y * 0.85, Y * 1.62, 0.085, 4)
    m.box((0, 1.04, 0.36), (1.08, 0.5, 2.2), 4, INK)
    for side in (-1, 1):
        m.tube(V(side * 0.84, -1.42, -2.12), V(side * 0.84, -1.42, 1.64), 0.07, 4)
        for z in (1.0, -1.0):
            m.tube(V(side * 0.6, -0.72, z), V(side * 0.84, -1.42, z), 0.058, 4)
    m.box((0.01, 2.26, 7.82), (0.16, 0.14, 0.16), 5, (2.7, 0.23, 0.03))
    m.box((0, -0.28, -2.45), (0.32, 0.17, 0.31), 5, (3.0, 2.5, 1.8))
    return m


class Scene:
    def __init__(self, width):
        self.w, self.h = width, round(width / 2.4)
        ctx = self.ctx = gl.create_standalone_context(backend="egl")
        self.prog = pr = ctx.program(
            vertex_shader="""#version 330
        uniform mat4 model, vp;
        in vec3 in_pos,in_normal,in_color;
        in float in_mat;
        out vec3 pos, normal, color;
        flat out int mat;
        void main(){
            pos=(model*vec4(in_pos,1.)).xyz;
            normal=mat3(model)*in_normal;
            color=in_color;
            mat=int(in_mat+.1);
            gl_Position=vp*vec4(pos,1.);
        }
        """,
            fragment_shader=(ROOT / "scene.glsl").read_text(),
        )
        self.noise = ctx.texture(
            (512, 512),
            1,
            np.random.default_rng(712)
            .integers(0, 256, (512, 512), dtype="u1")
            .tobytes(),
        )
        self.noise.build_mipmaps()
        self.noise.use(2)
        pr["noiseMap"] = 2
        self.land = boulevard().upload(ctx, pr)
        sky = Mesh()
        sky.box((0, 0, 0), (1500, 1500, 1500), 99, INK)
        self.sky = sky.upload(ctx, pr)
        self.car = coupe().upload(ctx, pr)
        self.traffic = coupe((0.047, 0.13, 0.32)).upload(ctx, pr)
        self.chopper = helicopter().upload(ctx, pr)
        rotors = Mesh()
        rotors.box((0, 1.625, 0), (12.9, 0.07, 0.26), 4, INK)
        self.rotors = rotors.upload(ctx, pr)
        self.rgb = ctx.texture((self.w, self.h), 4, dtype="f2")
        self.world = ctx.framebuffer(
            [self.rgb], ctx.depth_renderbuffer((self.w, self.h))
        )
        self.out = ctx.simple_framebuffer((self.w, self.h), components=3)
        self.post = ctx.program(
            vertex_shader="""#version 330
        out vec2 uv;
        void main() {
            vec2 a=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
            gl_Position=vec4(a*2.-1.,0.,1.);uv=a;
        }""",
            fragment_shader="""#version 330
        uniform sampler2D image;
        in vec2 uv;
        out vec4 final;
        void main(){
          vec2 p=vec2(uv.x,1.-uv.y);
          vec2 r=p-vec2(.5,.45);
          vec2 blur=r*pow(smoothstep(.19,.65,length(r)),2.)*.023;
          vec3 c=vec3(0);
          for(int i=0;i<6;i++)c+=textureLod(image,p+blur*(i/5.-.5),0.).rgb/6.;
          for(int i=1;i<=4;i++) {
              vec3 halo=textureLod(image,p,1.+float(i)).rgb;
              c+=max(halo-.68,0.)*.17;
          }
          c=max(c-vec3(.022,.018,.033),0.)*vec3(1.04,.995,1.08);
          c*=1.-dot(r,r)*.66;
          final=vec4(c,1.);
        }""",
        )
        self.triangle = ctx.vertex_array(self.post, [])

    def render(self, t):
        ctx, pr = self.ctx, self.prog
        self.world.use()
        ctx.enable(gl.DEPTH_TEST)
        ctx.clear(0.0, 0.0, 0.0, 1.0)
        s = 25 * t + 1.1 * t * t

        def lane(t):
            return (
                -1.72
                + 1.45 * (1.0 + tan(-0.80 + 0.32 * t)) * 0.7
                + 0.57 * sin(t * 1.36 - 0.4)
            )

        traj = drive(s, lane(t), -0.024 * cos(1.3 * t))
        car = traj[:3, 3]
        eye = V(
            roadx(s - 7.0) + lane(t) + 2.1 * cos(t * 1.01 + 0.2),
            1.38 + 0.38 * cos(1.43 * t + 1.0) + 0.026 * sin(t * 11),
            -s + 6.78 + 0.82 * cos(t * 1.53 - 0.64),
        )
        aim = car + V(-0.13, 0.865 + 0.17 * cos(t * 1.43 + 1.0), -0.88)
        vp = camera(eye, aim, 72 + 0.74 * cos(t * 3.0), 0.021 * sin(t * 1.9))
        pr["eye"].value = tuple(eye)
        pr["hero"].value = tuple(car)
        pr["clock"].value = t
        pr["vp"].write(vp.T.astype("f").tobytes())

        def show(mesh, mat=I):
            pr["model"].write(mat.T.astype("f").tobytes())
            mesh.render()

        show(self.sky)
        show(self.land)
        show(self.car, traj)
        show(self.traffic, drive(23.0 + 16.0 * t, 4.18))
        ch = transform(
            V(36 - 11.0 * t, 9.2 + 0.87 * sin(1.6 * t), -72.0 - s * 0.79), 1.16, 0.685
        )
        show(self.chopper, ch)
        show(self.rotors, ch @ transform(V(0, 0, 0), t * 27.0))
        self.out.use()
        ctx.disable(gl.DEPTH_TEST)
        self.rgb.build_mipmaps(max_level=5)
        self.rgb.use(0)
        self.triangle.render(vertices=3)
        return self.out.read(components=3, alignment=1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", type=Path, default=ROOT.parents[2] / "public/studio")
    ap.add_argument("--width", type=int, default=1440)
    ap.add_argument("--stills", type=float, nargs="+")
    opt = ap.parse_args()
    start = time.time()
    opt.out.mkdir(parents=True, exist_ok=True)
    sc = Scene(opt.width)
    print("Scene ready", round(time.time() - start, 2), flush=True)
    if opt.stills:
        from PIL import Image

        for t in opt.stills:
            image = Image.frombytes("RGB", (sc.w, sc.h), sc.render(t))
            image.resize((960, 400), Image.Resampling.LANCZOS).save(
                opt.out / f"frame{t:g}.png"
            )
            print(t, round(time.time() - start, 2), flush=True)
        return
    args = [
        "ffmpeg",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-s",
        f"{sc.w}x{sc.h}",
        "-pix_fmt",
        "rgb24",
        "-r",
        "30",
        "-i",
        "-",
    ]
    for size, w, q in [("web", 864, 25), ("lite", 576, 27)]:
        args += [
            "-vf",
            f"scale={w}:-2:flags=lanczos,format=yuv420p",
            "-c:v",
            "libx264",
            "-threads",
            "2",
            "-preset",
            "slow",
            "-crf",
            str(q),
            "-g",
            "30",
            "-profile:v",
            "main",
            "-movflags",
            "+faststart",
            "-an",
            str(opt.out / f"coast-{size}.mp4"),
        ]
    encode = subprocess.Popen(args, stdin=subprocess.PIPE)
    for frame in range(150):
        encode.stdin.write(sc.render(frame / 30))
        if frame % 15 == 0:
            print(frame, round(time.time() - start, 1), flush=True)
    encode.stdin.close()
    if encode.wait():
        raise RuntimeError("Encoder failed")


if __name__ == "__main__":
    main()
