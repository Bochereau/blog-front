import React from "react";
import PropTypes from "prop-types";

import { buildPostBackground, DEFAULT_BACKGROUND_ANGLE } from "../../../utils";

const DEFAULT_COLOR = "#4a6fa5";
const DEFAULT_COLOR_2 = "#1f2a44";

// Angles CSS de linear-gradient : le dégradé va de la couleur principale à la seconde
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

// Fond de l'article : une couleur, ou un dégradé de deux couleurs orienté.
// Une couleur vide = option désactivée.
const PostBackgroundField = ({ color, color2, angle, onChange }) => {
    const currentAngle = angle ?? DEFAULT_BACKGROUND_ANGLE;

    return (
        <div className="form-group post-background">
            <h3 className="form-group-title">🎨 Fond de l'article</h3>

            <div className="post-background-row">
                <label className="post-background-toggle">
                    <input
                        type="checkbox"
                        checked={Boolean(color)}
                        onChange={(e) => onChange(
                            e.target.checked
                                ? { backgroundColor: DEFAULT_COLOR }
                                : { backgroundColor: "", backgroundColor2: "" }
                        )}
                    />
                    Fond coloré
                </label>

                {color && (
                    <>
                        <label className="post-background-color">
                            Couleur principale
                            <input
                                type="color"
                                value={color}
                                onChange={(e) => onChange({ backgroundColor: e.target.value })}
                            />
                        </label>

                        <label className="post-background-toggle">
                            <input
                                type="checkbox"
                                checked={Boolean(color2)}
                                onChange={(e) => onChange({ backgroundColor2: e.target.checked ? DEFAULT_COLOR_2 : "" })}
                            />
                            Dégradé
                        </label>
                    </>
                )}

                {color && color2 && (
                    <>
                        <label className="post-background-color">
                            Seconde couleur
                            <input
                                type="color"
                                value={color2}
                                onChange={(e) => onChange({ backgroundColor2: e.target.value })}
                            />
                        </label>

                        <div className="post-background-directions" role="group" aria-label="Orientation du dégradé">
                            {DIRECTIONS.map((direction) => (
                                <button
                                    key={direction.angle}
                                    type="button"
                                    className={currentAngle === direction.angle ? "is-active" : ""}
                                    aria-pressed={currentAngle === direction.angle}
                                    aria-label={direction.label}
                                    title={direction.label}
                                    onClick={() => onChange({ backgroundAngle: direction.angle })}
                                >
                                    {direction.arrow}
                                </button>
                            ))}
                        </div>
                    </>
                )}
            </div>

            {color && (
                <div
                    className="post-background-sample"
                    style={{ background: buildPostBackground(color, color2, currentAngle) }}
                    aria-hidden="true"
                />
            )}
        </div>
    );
};

PostBackgroundField.propTypes = {
    color: PropTypes.string,
    color2: PropTypes.string,
    angle: PropTypes.number,
    onChange: PropTypes.func.isRequired,
};

export default PostBackgroundField;
