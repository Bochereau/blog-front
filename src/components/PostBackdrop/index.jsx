import React from "react";
import PropTypes from "prop-types";

import "./style.scss";

// Fond coloré d'un article : reste fixe derrière le contenu qui défile.
// La couche extérieure couvre la page, ou le cadre d'aperçu de l'admin.
const PostBackdrop = ({ background }) => (
    <div className="post-backdrop" aria-hidden="true">
        <div className="post-backdrop__view" style={{ background }} />
    </div>
);

PostBackdrop.propTypes = {
    background: PropTypes.string.isRequired,
};

export default PostBackdrop;
