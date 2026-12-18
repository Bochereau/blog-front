import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Monitor, Tablet, Smartphone, Sun, Moon } from "lucide-react";
import Post from "../Post";
import PreviewFrame from "./PreviewFrame";
import "./preview-styles.scss";
import { getPostBackground } from "../../utils/postBackground";
import { changeColor } from "../../actions";

const DEVICES = [
    { mode: 'desktop', label: 'Ordinateur', Icon: Monitor },
    { mode: 'tablet', label: 'Tablette', Icon: Tablet },
    { mode: 'mobile', label: 'Téléphone', Icon: Smartphone },
];

const ArticlePreview = ({form, togglePreview }) => {
    const [viewMode, setViewMode] = useState('desktop');

    const themes = useSelector((state) => state.themes);
    const light = useSelector((state) => state.lightTheme);
    const dispatch = useDispatch();

    // Même bascule que le bouton du menu : le choix vaut pour tout le site
    const toggleTheme = () => {
        const nextLight = !light;
        try {
            localStorage.setItem("theme", nextLight ? "light" : "dark");
        } catch (e) {
            // stockage indisponible : le choix vaut pour la session en cours
        }
        dispatch(changeColor(nextLight));
    };

    const postThemes = themes.filter(theme =>
        form.themes?.includes(theme._id)
    );

    // Fonction pour déterminer la classe CSS selon le mode d'affichage
    const getViewModeClass = () => {
        switch (viewMode) {
            case 'tablet':
                return 'preview-tablet-view';
            case 'mobile':
                return 'preview-mobile-view';
            default:
                return 'preview-desktop-view';
        }
    };

    // Fonction utilitaire pour adapter le body du formulaire au format attendu par Post
    const adaptBodyForPost = (formBody) => {
        if (!Array.isArray(formBody)) return [];
        return formBody.map(section => {
            // Support de la nouvelle structure (paragraphes)
            if (section.paragraphs && Array.isArray(section.paragraphs)) {
                return section;
            }

            // Ancienne structure (rétrocompatibilité)
            let images = [];
            let imageCaptions = [];
            // Si images est un tableau d'objets {url, caption}, on garde tel quel
            if (Array.isArray(section.images) && section.images.length > 0) {
                if (typeof section.images[0] === 'object' && section.images[0].url) {
                    images = section.images;
                } else {
                    // Sinon, on suppose que c'est un tableau de strings (URLs)
                    images = section.images.filter(Boolean);
                }
            }
            // Si captions sont présents dans le formulaire (optionnel)
            if (Array.isArray(section.imageCaptions)) {
                imageCaptions = section.imageCaptions;
            }
            return {
                subtitle: section.subtitle,
                text: section.text,
                images,
                imageCaptions,
                generalCaption: section.generalCaption || '',
            };
        });
    };

    const adaptedBody = adaptBodyForPost(form.body);

    // Fonction pour formater la date comme dans le composant Post
    const reverseDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className="post-preview-container">
            <div className="preview-header">
                <h2>Prévisualisation</h2>

                <div className="preview-device-selector">
                    {DEVICES.map(({ mode, label, Icon }) => (
                        <button
                            key={mode}
                            type="button"
                            className={`device-btn ${viewMode === mode ? 'active' : ''}`}
                            onClick={() => setViewMode(mode)}
                            title={`Vue ${label.toLowerCase()}`}
                            aria-pressed={viewMode === mode}
                        >
                            <Icon size={18} aria-hidden="true" />
                            <span>{label}</span>
                        </button>
                    ))}
                    <button
                        type="button"
                        className="device-btn"
                        onClick={toggleTheme}
                        title={light ? "Mode sombre" : "Mode clair"}
                        aria-label={light ? "Activer le mode sombre" : "Activer le mode clair"}
                    >
                        {light ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
                    </button>
                </div>

                <div className="preview-status">
                    <span className={`status-indicator ${form.isPublished ? 'published' : 'draft'}`}>
                        {form.isPublished ? 'Article publié' : 'Brouillon - Non publié'}
                    </span>
                </div>

                <button type="button" onClick={togglePreview} className="close-preview-btn">
                    Fermer la prévisualisation
                </button>
            </div>

            {/* L'article est rendu dans une iframe à la largeur de l'appareil, dans la même
                structure que la page publique (sans le menu) */}
            <div className={`preview-stage ${getViewModeClass()}`}>
                <PreviewFrame
                    className="preview-device"
                    title="Prévisualisation de l'article"
                    theme={light ? 'light' : 'dark'}
                >
                    <main className="wrapper">
                        <div className="page">
                            <div className="article">
                                <Post
                                    title={form.title || "Titre de l'article"}
                                    subtitle={form.subtitle || ''}
                                    mainImage={form.mainImage}
                                    {...getPostBackground(form)}
                                    publishedAt={form.createdAt}
                                    author={form.author || "Auteur"}
                                    introduction={form.introduction || "Votre introduction apparaîtra ici."}
                                    context={form.context}
                                    contextTitle={form.contextTitle}
                                    body={adaptedBody}
                                    firstContact={form.firstContact}
                                    firstContactTitle={form.firstContactTitle}
                                    conclusion={form.conclusion || "Votre conclusion apparaîtra ici."}
                                    themes={postThemes}
                                />
                            </div>
                        </div>
                    </main>
                </PreviewFrame>
            </div>
        </div>
    );
};

export default ArticlePreview;
