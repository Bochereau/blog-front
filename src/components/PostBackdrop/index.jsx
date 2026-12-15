import React from "react";
import PropTypes from "prop-types";
import classNames from "classnames";

import { buildPostBackground } from "../../utils/postBackground";
import BackdropShapes from "./BackdropShapes";
import "./style.scss";

// Fond coloré d'un article : reste fixe derrière le contenu qui défile.
// La couche extérieure couvre la page, ou le cadre d'aperçu de l'admin.
const PostBackdrop = ({ settings }) => (
    <span className="post-backdrop" aria-hidden="true">
        <span className={classNames("post-backdrop__view", { "post-backdrop__view--grain": settings.backgroundGrain })}>
            <span
                className="post-backdrop__colors"
                style={{
                    background: buildPostBackground(settings),
                    opacity: settings.backgroundIntensity / 100,
                }}
            >
                {settings.backgroundShapes.length > 0 && <BackdropShapes shapes={settings.backgroundShapes} />}
            </span>
        </span>
    </span>
);

PostBackdrop.propTypes = {
    // Réglages complets, voir getPostBackground
    settings: PropTypes.object.isRequired,
};

export default PostBackdrop;
