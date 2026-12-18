import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

// Document vide de l'iframe : les styles du site y sont recopiés au chargement
const FRAME_DOCUMENT = '<!doctype html><html lang="fr"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /></head><body></body></html>';

// Rend ses enfants dans une iframe : les media queries et les unités vh y suivent la
// taille de l'iframe, donc les vues tablette et téléphone donnent le rendu réel.
const PreviewFrame = ({ theme, className, title, children }) => {
    const frameRef = useRef(null);
    const [body, setBody] = useState(null);

    const handleLoad = () => {
        const frameDocument = frameRef.current?.contentDocument;
        if (!frameDocument) return;
        frameDocument.documentElement.classList.add("preview-frame");
        setBody(frameDocument.body);
    };

    // Recopie les feuilles de style du site, et les tient à jour : chunks chargés à la
    // demande et rechargement à chaud en développement ajoutent des <style> / <link>
    useEffect(() => {
        if (!body) return undefined;
        const frameHead = body.ownerDocument.head;

        const syncStyles = () => {
            frameHead.querySelectorAll("[data-preview-style]").forEach((node) => node.remove());
            document.head.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => {
                const copy = node.cloneNode(true);
                copy.setAttribute("data-preview-style", "");
                frameHead.appendChild(copy);
            });
        };

        let pending = 0;
        const observer = new MutationObserver(() => {
            cancelAnimationFrame(pending);
            pending = requestAnimationFrame(syncStyles);
        });

        syncStyles();
        observer.observe(document.head, { childList: true, subtree: true, characterData: true });
        return () => {
            observer.disconnect();
            cancelAnimationFrame(pending);
        };
    }, [body]);

    useEffect(() => {
        if (body) body.ownerDocument.documentElement.dataset.theme = theme;
    }, [body, theme]);

    return (
        <>
            <iframe
                ref={frameRef}
                className={className}
                title={title}
                srcDoc={FRAME_DOCUMENT}
                onLoad={handleLoad}
            />
            {body && createPortal(children, body)}
        </>
    );
};

export default PreviewFrame;
