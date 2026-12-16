import React, { useRef, useState } from "react";
import PropTypes from "prop-types";
import classNames from "classnames";

import PostBackdrop from "../../PostBackdrop";
import { SHAPE_TYPES } from "../../PostBackdrop/BackdropShapes";
import { MAX_SHAPES } from "../../../utils/postBackground";

const NEW_SHAPE = { color: "#ffffff", x: 50, y: 50, size: 40, width: 100, rotation: 0, opacity: 100, blur: 0 };

const RANGES = [
    { key: "size", label: "Taille", min: 5, max: 200, step: 1, unit: "%" },
    { key: "width", label: "Largeur", min: 5, max: 400, step: 5, unit: "%" },
    { key: "rotation", label: "Rotation", min: -180, max: 180, step: 5, unit: "°" },
    { key: "opacity", label: "Opacité", min: 5, max: 100, step: 1, unit: "%" },
    { key: "blur", label: "Flou", min: 0, max: 100, step: 1, unit: "%" },
];

const ARROW_MOVES = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

const clampPercent = (value) => Math.round(Math.min(Math.max(value, 0), 100));

// Échantillon du fond, sur lequel on ajoute, déplace et règle des formes simples.
// Les dernières formes de la liste passent devant les autres.
const PostShapesField = ({ settings, onChange }) => {
    const frameRef = useRef(null);
    const [selected, setSelected] = useState(null);
    const shapes = settings.backgroundShapes;
    const current = shapes[selected];
    const isFull = shapes.length >= MAX_SHAPES;

    const setShapes = (next) => onChange({ backgroundShapes: next });
    const updateShape = (index, changes) =>
        setShapes(shapes.map((shape, i) => (i === index ? { ...shape, ...changes } : shape)));

    const addShape = (shape) => {
        setShapes([...shapes, shape]);
        setSelected(shapes.length);
    };

    const removeShape = () => {
        setShapes(shapes.filter((_, i) => i !== selected));
        setSelected(null);
    };

    const moveLayer = (offset) => {
        const next = [...shapes];
        const target = selected + offset;
        [next[selected], next[target]] = [next[target], next[selected]];
        setShapes(next);
        setSelected(target);
    };

    const handleDrag = (event, index) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        const frame = frameRef.current.getBoundingClientRect();
        updateShape(index, {
            x: clampPercent(((event.clientX - frame.left) / frame.width) * 100),
            y: clampPercent(((event.clientY - frame.top) / frame.height) * 100),
        });
    };

    const handleKeyDown = (event, index) => {
        const move = ARROW_MOVES[event.key];
        if (!move) return;
        event.preventDefault();
        const { x, y } = shapes[index];
        updateShape(index, { x: clampPercent(x + move[0]), y: clampPercent(y + move[1]) });
    };

    return (
        <div className="post-shapes">
            <div className="post-background-sample" ref={frameRef}>
                <PostBackdrop settings={settings} />
                <span className="post-shapes-text-area" aria-hidden="true">Zone de texte</span>
                {shapes.map((shape, index) => (
                    <button
                        key={index}
                        type="button"
                        className={classNames("post-shapes-handle", { "is-active": index === selected })}
                        style={{ left: `${shape.x}%`, top: `${shape.y}%` }}
                        aria-label={`Déplacer : ${SHAPE_TYPES[shape.type]?.label} ${index + 1}`}
                        onPointerDown={(e) => {
                            e.currentTarget.setPointerCapture(e.pointerId);
                            setSelected(index);
                        }}
                        onPointerMove={(e) => handleDrag(e, index)}
                        onFocus={() => setSelected(index)}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                    >
                        {index + 1}
                    </button>
                ))}
            </div>

            <div className="post-shapes-panel">
                <span className="post-background-presets-title">Ajouter une forme ({shapes.length}/{MAX_SHAPES})</span>
                <div className="post-shapes-types">
                    {Object.entries(SHAPE_TYPES).map(([type, { label, drawing }]) => (
                        <button
                            key={type}
                            type="button"
                            title={label}
                            aria-label={`Ajouter : ${label}`}
                            disabled={isFull}
                            onClick={() => addShape({ ...NEW_SHAPE, type })}
                        >
                            <svg viewBox="-55 -55 110 110" fill="currentColor">{drawing}</svg>
                        </button>
                    ))}
                </div>

                {current ? (
                    <>
                        <span className="post-background-presets-title">
                            {SHAPE_TYPES[current.type]?.label} {selected + 1}
                        </span>
                        <label className="post-background-color">
                            Couleur
                            <input
                                type="color"
                                value={current.color}
                                onChange={(e) => updateShape(selected, { color: e.target.value })}
                            />
                        </label>
                        {RANGES.map(({ key, label, min, max, step, unit }) => (
                            <label key={key} className="post-background-range">
                                <span className="post-shapes-range-label">{label}</span>
                                <input
                                    type="range"
                                    min={min}
                                    max={max}
                                    step={step}
                                    value={current[key] ?? 0}
                                    onChange={(e) => updateShape(selected, { [key]: Number(e.target.value) })}
                                />
                                <output>{current[key] ?? 0} {unit}</output>
                            </label>
                        ))}
                        <div className="post-background-styles">
                            <button type="button" disabled={selected === 0} onClick={() => moveLayer(-1)}>Reculer</button>
                            <button type="button" disabled={selected === shapes.length - 1} onClick={() => moveLayer(1)}>Avancer</button>
                            <button
                                type="button"
                                disabled={isFull}
                                onClick={() => addShape({ ...current, x: clampPercent(current.x + 4), y: clampPercent(current.y + 4) })}
                            >
                                Dupliquer
                            </button>
                            <button type="button" onClick={removeShape}>Supprimer</button>
                        </div>
                    </>
                ) : shapes.length > 0 && (
                    <p>Clique sur un numéro pour régler la forme, ou fais-le glisser pour la déplacer.</p>
                )}
            </div>
        </div>
    );
};

PostShapesField.propTypes = {
    // Réglages complets, voir getPostBackground
    settings: PropTypes.object.isRequired,
    onChange: PropTypes.func.isRequired,
};

export default PostShapesField;
