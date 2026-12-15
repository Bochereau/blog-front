// Fond coloré d'un article. Réglages enregistrés dans le post (tous facultatifs) :
// - backgroundColor, backgroundColor2, backgroundColor3 : "" = couleur désactivée
// - backgroundStyle : "linear" (dégradé droit), "halo" (taches de couleur floues) ou "flat" (aplats nets)
// - backgroundAngle : sens du dégradé, ou côté d'où vient le halo principal
// - backgroundSpread : place de la couleur principale, en %
// - backgroundIntensity : opacité des couleurs sur le fond du site, en %
// - backgroundGrain : texture légère par-dessus les couleurs
// - backgroundShapes : formes posées sur les couleurs, de l'arrière vers l'avant, chacune avec
//   type (SHAPE_TYPES), color, x et y en % du cadre, size en % de sa hauteur, width en % de size,
//   rotation en degrés et opacity en %. Elles ne comptent pas dans la teinte du texte.
export const POST_BACKGROUND_DEFAULTS = {
    backgroundColor: "",
    backgroundColor2: "",
    backgroundColor3: "",
    backgroundStyle: "linear",
    backgroundAngle: 135,
    backgroundSpread: 50,
    backgroundIntensity: 100,
    backgroundGrain: false,
    backgroundShapes: [],
};

export const MAX_SHAPES = 8;

// Extrait les réglages d'un post ; les articles plus anciens reçoivent les valeurs par défaut
export const getPostBackground = (post) => Object.fromEntries(
    Object.entries(POST_BACKGROUND_DEFAULTS).map(([key, fallback]) => [key, post?.[key] ?? fallback])
);

// Garder en phase avec --page et --backdrop-veil dans styles/_theme.scss
const LIGHT_PAGE = [241, 241, 239];
const DARK_PAGE = [10, 10, 11];
const DARK_VEIL = { rgb: [10, 10, 11], alpha: 0.45 };

const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mixRgb = (a, b, ratio) => a.map((value, i) => value + (b[i] - value) * ratio);

// Atténuation douce du halo, du centre (0) au bord (1)
const haloFade = (distance) => {
    const t = Math.min(Math.max(distance, 0), 1);
    return 1 - t * t * (3 - 2 * t);
};

// Point du bord du cadre (en %) situé dans la direction donnée
const edgePoint = (angle) => {
    const rad = (angle * Math.PI) / 180;
    const x = Math.sin(rad);
    const y = -Math.cos(rad);
    const scale = 50 / Math.max(Math.abs(x), Math.abs(y));
    return { x: 50 + x * scale, y: 50 + y * scale };
};

// Halos du premier plan à l'arrière-plan. La 2e couleur vient du côté choisi, avec un rappel
// discret à l'opposé ; la 3e se place de l'autre côté.
const getHalos = ({ backgroundColor2, backgroundColor3, backgroundAngle, backgroundSpread }) => {
    const radius = 150 - backgroundSpread;
    const halos = [
        { color: backgroundColor2, ...edgePoint(backgroundAngle), radius, alpha: 1 },
        { color: backgroundColor2, ...edgePoint(backgroundAngle + 215), radius: radius * 0.6, alpha: 0.35 },
    ];
    if (backgroundColor3) {
        halos.splice(1, 0, {
            color: backgroundColor3, ...edgePoint(backgroundAngle + 145), radius: radius * 0.85, alpha: 0.9,
        });
    }
    return halos;
};

const HALO_STOPS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1];
const haloToCss = ({ color, x, y, radius, alpha }) => {
    const rgb = hexToRgb(color).join(", ");
    const stops = HALO_STOPS.map((stop) => `rgba(${rgb}, ${(alpha * haloFade(stop)).toFixed(3)}) ${stop * 100}%`);
    return `radial-gradient(${radius.toFixed(1)}% ${radius.toFixed(1)}% at ${x.toFixed(1)}% ${y.toFixed(1)}%, ${stops.join(", ")})`;
};

// Style "flat" : fin de la 2e couleur quand il y en a trois, en %
const flatSecondEdge = (spread) => spread + (100 - spread) * 0.5;

// Valeur CSS `background`, ou "" sans couleur principale (l'article garde le fond du site)
export const buildPostBackground = (settings) => {
    const { backgroundColor: c1, backgroundColor2: c2, backgroundColor3: c3, backgroundStyle, backgroundAngle, backgroundSpread } = settings;
    if (!c1) return "";
    if (!c2) return c1;
    if (backgroundStyle === "halo") return [...getHalos(settings).map(haloToCss), c1].join(", ");
    if (backgroundStyle === "flat") {
        // 1px de transition : évite l'effet d'escalier sur les bords en diagonale
        const edge = (from, to, at) => `${from} ${at}%, ${to} calc(${at}% + 1px)`;
        const edges = [edge(c1, c2, backgroundSpread)];
        if (c3) edges.push(edge(c2, c3, flatSecondEdge(backgroundSpread)));
        return `linear-gradient(${backgroundAngle}deg, ${edges.join(", ")})`;
    }
    return c3
        ? `linear-gradient(${backgroundAngle}deg, ${c1}, ${c2} ${backgroundSpread}%, ${c3})`
        : `linear-gradient(${backgroundAngle}deg, ${c1}, ${backgroundSpread}%, ${c2})`;
};

// Couleurs du fond aux endroits où passe le texte
const sampleColors = (settings) => {
    const { backgroundColor, backgroundColor2, backgroundColor3, backgroundStyle, backgroundSpread } = settings;
    const c1 = hexToRgb(backgroundColor);
    if (!backgroundColor2) return [c1];

    if (backgroundStyle === "halo") {
        const halos = getHalos(settings).reverse();
        return [20, 50, 80].flatMap((y) => [30, 50, 70].map((x) => halos.reduce((rgb, halo) => {
            const distance = Math.hypot(x - halo.x, y - halo.y) / halo.radius;
            return mixRgb(rgb, hexToRgb(halo.color), halo.alpha * haloFade(distance));
        }, c1)));
    }

    const c2 = hexToRgb(backgroundColor2);
    if (backgroundStyle === "flat") {
        return [20, 35, 50, 65, 80].map((at) => {
            if (at < backgroundSpread) return c1;
            return backgroundColor3 && at > flatSecondEdge(backgroundSpread) ? hexToRgb(backgroundColor3) : c2;
        });
    }

    const middle = backgroundSpread / 100;
    return [0.2, 0.5, 0.8].map((t) => {
        if (!backgroundColor3) return mixRgb(c1, c2, t ** (Math.log(0.5) / Math.log(middle)));
        return t < middle
            ? mixRgb(c1, c2, t / middle)
            : mixRgb(c2, hexToRgb(backgroundColor3), (t - middle) / (1 - middle));
    });
};

// Luminance relative (WCAG), de 0 (noir) à 1 (blanc)
const luminance = (rgb) => {
    const [r, g, b] = rgb.map((value) => {
        const c = value / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const pickTone = (colors) => {
    const levels = colors.map(luminance);
    const withWhite = 1.05 / (Math.max(...levels) + 0.05);
    const withBlack = (Math.min(...levels) + 0.05) / 0.05;
    return withWhite > withBlack ? "light" : "dark";
};

// Teinte du texte posé directement sur le fond coloré : "light" ou "dark", pour chaque thème.
// Le texte défile devant le fond : on compare le pire contraste sur plusieurs points,
// et on garde la teinte qui s'en sort le mieux.
export const getPostTextTones = (settings) => {
    if (!settings.backgroundColor) return null;

    const colors = sampleColors(settings);
    const intensity = settings.backgroundIntensity / 100;
    return {
        light: pickTone(colors.map((rgb) => mixRgb(LIGHT_PAGE, rgb, intensity))),
        dark: pickTone(colors.map((rgb) => mixRgb(DARK_PAGE, mixRgb(rgb, DARK_VEIL.rgb, DARK_VEIL.alpha), intensity))),
    };
};

const shape = (type, color, x, y, size, width = 100, rotation = 0, opacity = 100) => ({
    type, color, x, y, size, width, rotation, opacity,
});

// Ambiances prêtes à l'emploi, par style : un clic remplit tous les réglages,
// sauf le grain et les formes, qui restent au choix
const presets = (backgroundStyle, rows) => rows.map(
    ([name, backgroundColor, backgroundColor2, backgroundColor3, backgroundAngle, backgroundSpread]) => ({
        name,
        settings: {
            backgroundColor, backgroundColor2, backgroundColor3, backgroundStyle, backgroundAngle, backgroundSpread,
            backgroundIntensity: 100,
        },
    })
);
export const POST_BACKGROUND_PRESETS = {
    halo: presets("halo", [
        ["Aurore", "#14304a", "#2fbf8f", "#7a4fc9", 0, 60],
        ["Crépuscule", "#e8894f", "#8c3b2a", "#f9cf7a", 180, 50],
        ["Abysses", "#10344a", "#07131f", "#2b8a94", 180, 50],
        ["Forêt", "#5f7a6b", "#24392f", "#b9c9bd", 180, 50],
        ["Néon", "#2a1a4a", "#d6336c", "#1fa2c4", 45, 65],
        ["Pastel", "#f3d9e6", "#bcd7f5", "#fdf0c4", 135, 50],
        ["Braise", "#2a0f0f", "#d9431e", "#7a1420", 180, 65],
        ["Galaxie", "#17153b", "#6a3fb5", "#c75b9b", 315, 60],
    ]),
    linear: presets("linear", [
        ["Ciel clair", "#5aa9e6", "#d8effb", "", 180, 50],
        ["Menthe", "#d5f5e3", "#48b89f", "", 135, 50],
        ["Lavande", "#e4dcf7", "#8d78cf", "", 180, 50],
        ["Pêche", "#ffe0c7", "#ff8f7a", "", 135, 50],
        ["Citron vert", "#f4f7a1", "#7cc242", "", 135, 50],
        ["Nuit", "#0b1026", "#33457e", "", 180, 60],
        ["Dune", "#f2dcae", "#c68642", "", 180, 50],
        ["Acier", "#cfd6dc", "#56636f", "", 180, 50],
    ]),
    flat: presets("flat", [
        ["Blanc et rouge", "#f7f7f5", "#e3001b", "", 135, 65],
        ["Primaires", "#ffd500", "#e3001b", "#1557b0", 135, 50],
        ["Noir et jaune", "#141414", "#ffd400", "", 135, 70],
        ["Rétro", "#f3e3c3", "#e4793a", "#2f6f73", 180, 55],
        ["Océan", "#bfe6f2", "#2b9cc4", "#12436d", 180, 45],
        ["Pop", "#ff5fa2", "#ffe14d", "#35c9c0", 45, 50],
        ["Sapin", "#e9efe2", "#3f7d58", "#1d3b2c", 225, 55],
        ["Violet et orange", "#5b2a86", "#ff8a1f", "", 90, 70],
    ]),
};

// Scènes prêtes à l'emploi : une ambiance et ses formes. Celles du milieu sont cachées par le
// texte sur ordinateur, mais ce sont elles qu'on voit sur téléphone.
const scene = (name, colors, backgroundShapes) => {
    const [{ settings }] = presets("linear", [[name, ...colors]]);
    return { name, settings: { ...settings, backgroundShapes } };
};
export const POST_BACKGROUND_SCENES = [
    scene("Moulin", ["#7fa79b", "#efd08a", "#c98f4e", 180, 60], [
        shape("rectangle", "#5e3a22", 70, 93, 60, 22, 76, 40),
        shape("rectangle", "#d9ab68", 90, 74, 60, 32),
        shape("rectangle", "#9a663a", 94.5, 74, 60, 9),
        shape("triangle", "#6b3d24", 90, 39, 13, 180),
        shape("arch", "#4a2b1a", 88.5, 94, 16, 50),
        shape("mill", "#4a2b1a", 90, 44, 66, 100, 20),
    ]),
    scene("Soleil levant", ["#fbe3b5", "#f6a35c", "", 180, 50], [
        shape("rays", "#e8432e", 50, 70, 260, 100, 0, 45),
        shape("circle", "#e8432e", 50, 70, 60),
    ]),
    scene("Montagnes", ["#9fc6dd", "#f1e3d3", "", 180, 55], [
        shape("circle", "#fff6dc", 20, 24, 18),
        shape("triangle", "#8ba3b8", 80, 66, 80, 130),
        shape("triangle", "#6c879f", 12, 72, 70, 140),
        shape("triangle", "#6c879f", 46, 74, 56, 110),
        shape("triangle", "#3f5871", 94, 82, 60, 150),
        shape("triangle", "#2f4357", 2, 88, 50, 160),
    ]),
    scene("Clair de lune", ["#0b1433", "#2c3f7a", "", 180, 60], [
        shape("circle", "#f3efd2", 88, 28, 26),
        shape("ring", "#f3efd2", 88, 28, 42, 100, 0, 18),
        shape("wave", "#1f3264", 50, 92, 50, 360),
        shape("wave", "#14224a", 54, 102, 50, 420),
    ]),
    scene("Ville", ["#f08a5d", "#b83b5e", "#3a1c4a", 180, 45], [
        shape("circle", "#ffd27a", 10, 40, 34),
        shape("rectangle", "#4d2350", 6, 80, 60, 30),
        shape("rectangle", "#32173d", 15, 86, 50, 26),
        shape("rectangle", "#4d2350", 86, 76, 70, 26),
        shape("rectangle", "#32173d", 95, 84, 60, 36),
        shape("rectangle", "#4d2350", 43, 82, 60, 22),
        shape("rectangle", "#4d2350", 59, 78, 60, 20),
        shape("rectangle", "#32173d", 51, 88, 60, 24),
    ]),
    scene("Arches", ["#f4e4cf", "#dfa98c", "", 180, 55], [
        shape("arch", "#c8694f", 8, 68, 80, 60),
        shape("arch", "#7c3a3a", 8, 78, 60, 52),
        shape("arch", "#c8694f", 92, 68, 80, 60),
        shape("arch", "#7c3a3a", 92, 78, 60, 52),
        shape("arch", "#c8694f", 50, 79, 66, 56),
        shape("arch", "#7c3a3a", 50, 86, 50, 50),
    ]),
];
