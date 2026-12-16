import React, { useId } from "react";
import PropTypes from "prop-types";

// Cadre de composition : les positions (en %) et les tailles (en % de la hauteur) s'y rapportent
const FRAME_WIDTH = 160;
const FRAME_HEIGHT = 100;

const range = (count) => Array.from({ length: count }, (_, i) => i);

const rayPath = range(12).map((i) => {
    const point = (angle) => `${(50 * Math.sin(angle)).toFixed(2)} ${(-50 * Math.cos(angle)).toFixed(2)}`;
    const start = (i * Math.PI) / 6;
    return `M0 0 L${point(start - Math.PI / 24)} L${point(start + Math.PI / 24)} Z`;
}).join(" ");

// Dessin de chaque forme dans un carré de 100 de côté, centré sur 0
export const SHAPE_TYPES = {
    circle: { label: "Cercle", drawing: <circle r="50" /> },
    ring: { label: "Anneau", drawing: <circle r="43" fill="none" stroke="currentColor" strokeWidth="14" /> },
    triangle: { label: "Triangle", drawing: <path d="M0 -50 L50 50 L-50 50 Z" /> },
    rectangle: { label: "Rectangle", drawing: <rect x="-50" y="-50" width="100" height="100" /> },
    arch: { label: "Arche", drawing: <path d="M-50 50 V0 A50 50 0 0 1 50 0 V50 Z" /> },
    wave: { label: "Vague", drawing: <path d="M-50 -20 Q-37.5 -45 -25 -20 T0 -20 T25 -20 T50 -20 V50 H-50 Z" /> },
    rays: { label: "Rayons", drawing: <path d={rayPath} /> },
    mill: {
        label: "Ailes de moulin",
        drawing: (
            <>
                <circle r="4" />
                {range(4).map((i) => (
                    <g key={i} transform={`rotate(${i * 90})`}>
                        <rect x="-1.25" y="-50" width="2.5" height="50" />
                        <rect x="12" y="-50" width="1.5" height="38" />
                        {range(6).map((slat) => (
                            <rect key={slat} x="0" y={-50 + slat * 6.6} width="13.5" height="5" />
                        ))}
                    </g>
                ))}
            </>
        ),
    },
};

// Le cadre couvre toujours l'écran. Sur un écran étroit il est rogné sur les côtés :
// on garde alors le côté où se trouvent les formes, les plus grandes comptant davantage.
const getAlignment = (shapes) => {
    const total = shapes.reduce((sum, { size }) => sum + size, 0);
    const center = shapes.reduce((sum, { x, size }) => sum + x * size, 0) / total;
    if (center < 35) return "xMinYMid";
    return center > 65 ? "xMaxYMid" : "xMidYMid";
};

// Le flou (0 à 100) se mesure sur le cadre et non sur la forme : il reste régulier sur une forme étirée.
// La marge autour du cadre laisse le flou maximal s'étaler sans être coupé.
const BLUR_RATIO = 0.2;
const BLUR_MARGIN = 60;

const BackdropShapes = ({ shapes }) => {
    const filterId = `shape-blur-${useId().replace(/:/g, "")}`;

    return (
        <svg
            className="post-backdrop__shapes"
            viewBox={`0 0 ${FRAME_WIDTH} ${FRAME_HEIGHT}`}
            preserveAspectRatio={`${getAlignment(shapes)} slice`}
        >
            {shapes.map(({ type, color, x, y, size, width, rotation, opacity, blur = 0 }, index) => (
                <g key={index} opacity={opacity / 100} filter={blur > 0 ? `url(#${filterId}-${index})` : undefined}>
                    {blur > 0 && (
                        <filter
                            id={`${filterId}-${index}`}
                            filterUnits="userSpaceOnUse"
                            x={-BLUR_MARGIN}
                            y={-BLUR_MARGIN}
                            width={FRAME_WIDTH + 2 * BLUR_MARGIN}
                            height={FRAME_HEIGHT + 2 * BLUR_MARGIN}
                            colorInterpolationFilters="sRGB"
                        >
                            <feGaussianBlur stdDeviation={blur * BLUR_RATIO} />
                        </filter>
                    )}
                    <g
                        transform={`translate(${(x * FRAME_WIDTH) / 100} ${(y * FRAME_HEIGHT) / 100}) rotate(${rotation}) scale(${(size * width) / 10000} ${size / 100})`}
                        fill={color}
                        color={color}
                    >
                        {SHAPE_TYPES[type]?.drawing}
                    </g>
                </g>
            ))}
        </svg>
    );
};

BackdropShapes.propTypes = {
    // Voir backgroundShapes dans utils/postBackground.js
    shapes: PropTypes.array.isRequired,
};

export default BackdropShapes;
