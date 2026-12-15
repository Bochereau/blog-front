// Construit une URL Cloudinary avec des transformations (w_..., f_auto, q_...)
export const buildCloudinaryVariant = (url, width, quality = "auto") => {
    if (!url || typeof url !== "string") return "";

    const marker = "/upload/";
    const index = url.indexOf(marker);
    if (index === -1) return url;

    const prefix = url.slice(0, index + marker.length);
    const suffix = url.slice(index + marker.length);

    const transformations = `w_${width},f_auto,q_${quality}`;
    if (suffix && !suffix.startsWith("v")) {
        return url;
    }
    return `${prefix}${transformations}/${suffix}`;
};

// function to return DD/MM/YYYY date
export const reverseDate = (str) => {
    let newDate = str.replaceAll('-', '/').substring(0, 10);
    return newDate.split('/').reverse().join('/');
}

// function to shuffle an array
export const shuffleArray = (array) => {
    let newArray = array.sort(() => Math.random() - 0.5);
    return newArray;
}

// function to slice an array with n entry
export const sliceArray = (array, n) => {
    let newArray = array.slice(0, n);
    return newArray;
}

// function to remove an object from the array knowing its id
export const removeObject = (array, id) => {
    let newArray = array.filter((item) => item.id !== id);
    return newArray;
}

// function to return an array with similar theme
export const themedArray = (array, theme) => {
    let newArray = array.filter((item) => item.attributes.theme.data.attributes.name === theme);
    return newArray;
}

// function to sort and reverse an array by date
export const sortedByCreationArray = (array) => {
    let newArray = array.sort((a, b) => a.publishedAt - b.publishedAt).reverse();
    return newArray;
}

// function to sort posts by publication date (newest first)
export const sortedByPublishedAtDesc = (array) => {
    return [...array].sort((a, b) => {
        const dateA = new Date(a?.publishedAt || 0).getTime();
        const dateB = new Date(b?.publishedAt || 0).getTime();
        return dateB - dateA;
    });
}

// function to sort an array by name
export const sortedByNameArray = (array) => {
    let newArray = array.sort(function (a, b) {
        if (a.slug < b.slug) { return -1; }
        if (a.slug > b.slug) { return 1; }
        return 0;
    })
    return newArray;
}

// function to get related posts from a post
export const createRelatedPosts = (posts, currentId, currentThemes, limit = 5) => {
    let related = posts.filter(post => {
        if (post._id === currentId) return false;
        const themeIds = post.themes.map(t => t._id);
        return themeIds.some(id => currentThemes.includes(id));
    });

    // Complément aléatoire si moins que le minimum
    if (related.length < limit) {
        const others = posts.filter(p => p._id !== currentId && !related.includes(p));
        related = [...related, ...shuffleArray(others).slice(0, limit - related.length)];
    }

    return shuffleArray(related).slice(0, limit);
};

export function buildCommentTree(comments) {
    const map = {};
    const roots = [];

    comments?.forEach(comment => {
        map[comment._id] = { ...comment, replies: [] };
    });

    comments?.forEach(comment => {
        if (comment.replyTo && map[comment.replyTo]) {
            map[comment.replyTo].replies.push(map[comment._id]);
        } else {
            roots.push(map[comment._id]);
        }
    });

    return roots;
}
// Titres par défaut des parties « contexte » et « premier contact » d'un article,
// utilisés quand aucun titre personnalisé n'est saisi dans l'admin.
export const DEFAULT_CONTEXT_TITLE = "Un peu de contexte";
export const DEFAULT_FIRST_CONTACT_TITLE = "Premier contact";

// Fond coloré d'un article : couleur unie, ou dégradé si une seconde couleur est choisie.
// Retourne "" sans couleur principale (l'article garde alors le fond du site).
export const DEFAULT_BACKGROUND_ANGLE = 135;
export const buildPostBackground = (color, color2, angle = DEFAULT_BACKGROUND_ANGLE) => {
    if (!color) return "";
    return color2 ? `linear-gradient(${angle}deg, ${color}, ${color2})` : color;
};

// Voile sombre posé sur le fond coloré en thème sombre : garder en phase avec
// --backdrop-veil dans styles/_theme.scss.
const DARK_VEIL = { rgb: [10, 10, 11], alpha: 0.45 };

const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mixRgb = (a, b, ratio) => a.map((value, i) => value + (b[i] - value) * ratio);

// Luminance relative (WCAG), de 0 (noir) à 1 (blanc)
const luminance = (rgb) => {
    const [r, g, b] = rgb.map((value) => {
        const c = value / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// Teinte du texte posé directement sur le fond coloré : "light" ou "dark", pour chaque thème.
// Le texte défile devant le dégradé : on compare le pire contraste sur plusieurs points,
// et on garde la teinte qui s'en sort le mieux.
export const getPostTextTones = (color, color2) => {
    if (!color) return null;

    const start = hexToRgb(color);
    const end = color2 ? hexToRgb(color2) : start;
    const samples = [0.2, 0.5, 0.8].map((ratio) => mixRgb(start, end, ratio));

    const pickTone = (colors) => {
        const levels = colors.map(luminance);
        const withWhite = 1.05 / (Math.max(...levels) + 0.05);
        const withBlack = (Math.min(...levels) + 0.05) / 0.05;
        return withWhite > withBlack ? "light" : "dark";
    };

    return {
        light: pickTone(samples),
        dark: pickTone(samples.map((rgb) => mixRgb(rgb, DARK_VEIL.rgb, DARK_VEIL.alpha))),
    };
};
