import React from "react";
import PropTypes from "prop-types";

import PostBackdrop from "../../PostBackdrop";
import PostShapesField from "./PostShapesField";
import { getPostBackground, POST_BACKGROUND_PRESETS, POST_BACKGROUND_SCENES } from "../../../utils/postBackground";

const DEFAULT_COLOR = "#4a6fa5";
const DEFAULT_COLOR_2 = "#1f2a44";
const DEFAULT_COLOR_3 = "#a9c4e4";

const STYLES = [
    { value: "linear", label: "Linéaire" },
    { value: "halo", label: "Halos" },
    { value: "flat", label: "Aplats" },
];

// Angles CSS : côté vers lequel se trouve la seconde couleur
const DIRECTIONS = [
    { angle: 0, arrow: "↑", label: "Vers le haut" },
    { angle: 45, arrow: "↗", label: "Vers le haut à droite" },
    { angle: 90, arrow: "→", label: "Vers la droite" },
    { angle: 135, arrow: "↘", label: "Vers le bas à droite" },
    { angle: 180, arrow: "↓", label: "Vers le bas" },
    { angle: 225, arrow: "↙", label: "Vers le bas à gauche" },
    { angle: 270, arrow: "←", label: "Vers la gauche" },
    { angle: 315, arrow: "↖", label: "Vers le haut à gauche" },
];

const PRESET_GROUPS = [
    ...STYLES.map(({ value, label }) => ({ label, presets: POST_BACKGROUND_PRESETS[value] })),
    { label: "Scènes avec formes", presets: POST_BACKGROUND_SCENES },
];

// JSON : backgroundShapes est une liste
const isSamePreset = (settings, preset) =>
    Object.keys(preset).every((key) => JSON.stringify(settings[key]) === JSON.stringify(preset[key]));

// Fond de l'article : une couleur, ou un mélange de deux ou trois couleurs.
// Une couleur vide = option désactivée.
const PostBackgroundField = ({ settings, onChange }) => {
    const { backgroundColor, backgroundColor2, backgroundColor3, backgroundStyle, backgroundAngle } = settings;
    const hasGradient = Boolean(backgroundColor && backgroundColor2);

    const renderToggle = (label, checked, onToggle) => (
        <label className="post-background-toggle">
            <input type="checkbox" checked={checked} onChange={(e) => onToggle(e.target.checked)} />
            {label}
        </label>
    );

    const renderColor = (label, key) => (
        <label className="post-background-color">
            {label}
            <input type="color" value={settings[key]} onChange={(e) => onChange({ [key]: e.target.value })} />
        </label>
    );

    const renderRange = (label, key, min, max, title) => (
        <label className="post-background-range" title={title}>
            {label}
            <input
                type="range"
                min={min}
                max={max}
                step={5}
                value={settings[key]}
                onChange={(e) => onChange({ [key]: Number(e.target.value) })}
            />
            <output>{settings[key]} %</output>
        </label>
    );

    return (
        <div className="form-group post-background">
            <h3 className="form-group-title">🎨 Fond de l'article</h3>

            {PRESET_GROUPS.map(({ label, presets }) => (
                <div key={label} className="post-background-presets" role="group" aria-label={`Ambiances : ${label}`}>
                    <span className="post-background-presets-title">{label}</span>
                    {presets.map((preset) => {
                        const isActive = isSamePreset(settings, preset.settings);
                        return (
                            <button
                                key={preset.name}
                                type="button"
                                className={isActive ? "is-active" : ""}
                                aria-pressed={isActive}
                                onClick={() => onChange(preset.settings)}
                            >
                                <span className="post-background-preset-swatch">
                                    <PostBackdrop settings={getPostBackground(preset.settings)} />
                                </span>
                                {preset.name}
                            </button>
                        );
                    })}
                </div>
            ))}

            <div className="post-background-row">
                {renderToggle("Fond coloré", Boolean(backgroundColor), (checked) => onChange(
                    checked
                        ? { backgroundColor: DEFAULT_COLOR }
                        : { backgroundColor: "", backgroundColor2: "", backgroundColor3: "" }
                ))}
                {backgroundColor && renderColor("Couleur principale", "backgroundColor")}

                {backgroundColor && renderToggle("Plusieurs couleurs", hasGradient, (checked) => onChange(
                    checked
                        ? { backgroundColor2: DEFAULT_COLOR_2 }
                        : { backgroundColor2: "", backgroundColor3: "" }
                ))}
                {hasGradient && renderColor("Seconde couleur", "backgroundColor2")}

                {hasGradient && renderToggle("Troisième couleur", Boolean(backgroundColor3), (checked) => onChange({
                    backgroundColor3: checked ? DEFAULT_COLOR_3 : "",
                }))}
                {hasGradient && backgroundColor3 && renderColor("Teinte", "backgroundColor3")}
            </div>

            {hasGradient && (
                <div className="post-background-row">
                    <div className="post-background-styles" role="group" aria-label="Style du mélange">
                        {STYLES.map(({ value, label }) => (
                            <button
                                key={value}
                                type="button"
                                className={backgroundStyle === value ? "is-active" : ""}
                                aria-pressed={backgroundStyle === value}
                                onClick={() => onChange({ backgroundStyle: value })}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    <div className="post-background-directions" role="group" aria-label="Orientation">
                        {DIRECTIONS.map((direction) => (
                            <button
                                key={direction.angle}
                                type="button"
                                className={backgroundAngle === direction.angle ? "is-active" : ""}
                                aria-pressed={backgroundAngle === direction.angle}
                                aria-label={direction.label}
                                title={direction.label}
                                onClick={() => onChange({ backgroundAngle: direction.angle })}
                            >
                                {direction.arrow}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {backgroundColor && (
                <div className="post-background-row">
                    {hasGradient && renderRange("Répartition", "backgroundSpread", 10, 90, "Place laissée à la couleur principale")}
                    {renderRange("Intensité", "backgroundIntensity", 10, 100, "Force des couleurs par rapport au fond du site")}
                    {renderToggle("Grain", settings.backgroundGrain, (checked) => onChange({ backgroundGrain: checked }))}
                </div>
            )}

            {backgroundColor && <PostShapesField settings={settings} onChange={onChange} />}
        </div>
    );
};

PostBackgroundField.propTypes = {
    // Réglages complets, voir getPostBackground
    settings: PropTypes.object.isRequired,
    onChange: PropTypes.func.isRequired,
};

export default PostBackgroundField;
