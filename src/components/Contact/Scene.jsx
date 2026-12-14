import React, { useMemo } from "react";

// Décor de la page Contact : forêt de troncs dans la brume, en silhouettes, sur trois plans.
// Tout est généré en SVG à partir d'un pseudo-aléatoire à graine fixe : le dessin est
// identique à chaque rendu, sans aucune image à charger.

const W = 1440;
const H = 600;

// Générateur pseudo-aléatoire déterministe (mulberry32)
const random = (seed) => () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const r1 = (n) => Math.round(n * 10) / 10;

// Un tronc effilé, rien d'autre
const tree = (x, width, height, base) => {
    const top = base - height;
    return `M${r1(x - width / 2)},${base} L${r1(x - width * 0.22)},${r1(top)} L${r1(x + width * 0.22)},${r1(top)} L${r1(x + width / 2)},${base}Z`;
};

const forest = ({ seed, count, minW, maxW, minH, maxH, base }) => {
    const rand = random(seed);
    let d = "";
    for (let i = 0; i < count; i += 1) {
        const x = (W / count) * (i + rand());
        const width = minW + rand() * (maxW - minW);
        const height = minH + rand() * (maxH - minH);
        d += tree(x, width, height, base) + " ";
    }
    return d;
};

const Scene = () => {
    const layers = useMemo(
        () => ({
            far: forest({ seed: 7, count: 34, minW: 4, maxW: 11, minH: 320, maxH: 600, base: H }),
            mid: forest({ seed: 21, count: 14, minW: 9, maxW: 20, minH: 420, maxH: 640, base: H }),
            // Premier plan : quelques gros troncs cadrant la scène sur les bords
            near: [[46, 52], [200, 30], [1262, 38], [1404, 64]]
                .map(([x, w]) => tree(x, w, 680, 600))
                .join(" "),
        }),
        []
    );

    const svgProps = {
        viewBox: `0 0 ${W} ${H}`,
        preserveAspectRatio: "xMidYMax slice",
        xmlns: "http://www.w3.org/2000/svg",
        focusable: "false",
    };

    return (
        <div className="contact-scene" aria-hidden="true">
            <div className="contact-scene__fog contact-scene__fog--back" />

            <svg className="contact-scene__layer contact-scene__layer--far" {...svgProps}>
                <path d={layers.far} fill="currentColor" />
            </svg>

            <div className="contact-scene__fog contact-scene__fog--mid" />

            <svg className="contact-scene__layer contact-scene__layer--mid" {...svgProps}>
                <path d={layers.mid} fill="currentColor" />
            </svg>

            <svg className="contact-scene__layer contact-scene__layer--near" {...svgProps}>
                <path d={layers.near} fill="currentColor" />
            </svg>

            <div className="contact-scene__fog contact-scene__fog--front" />
            <div className="contact-scene__grain" />
        </div>
    );
};

export default Scene;
