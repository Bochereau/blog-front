import React from "react";
import { useSelector, useDispatch } from "react-redux";
import classNames from "classnames";
import { NavLink, Link } from "react-router-dom";
import { Sun, Moon } from "lucide-react";

import { changeColor } from "../../actions";

import Logo from "../../assets/image/logo.png";
import "./style.scss";

const Menu = () => {
  const dispatch = useDispatch();
//   const open = useSelector((state) => state.menuOpen);
  const light = useSelector((state) => state.lightTheme);

  const toggleTheme = () => {
    const nextLight = !light;
    try {
      localStorage.setItem("theme", nextLight ? "light" : "dark");
    } catch (e) {
      // stockage indisponible : le choix vaut pour la session en cours
    }
    // Transition douce uniquement lors d'une bascule volontaire
    const root = document.documentElement;
    root.classList.add("theme-transition");
    window.setTimeout(() => root.classList.remove("theme-transition"), 350);
    dispatch(changeColor(nextLight));
  };

  // Le bouton existe en deux exemplaires (barre mobile / nav large), un seul est affiché
  const themeButton = (variant) => (
    <button
      type="button"
      className={`menu-theme ${variant}`}
      onClick={toggleTheme}
      aria-label={light ? "Activer le mode sombre" : "Activer le mode clair"}
      title={light ? "Mode sombre" : "Mode clair"}
    >
      {light ? <Moon size={20} aria-hidden="true" /> : <Sun size={20} aria-hidden="true" />}
    </button>
  );

  return (
    <div className="menu">
      {/* Barre du haut, petits écrans uniquement */}
      <div className="menu-small">
        <Link to="/" className="menu-small-home" aria-label="Limit Break - Retour à l'accueil">
          <img className="menu-small-logo" src={Logo} alt="" />
        </Link>
        {themeButton("menu-theme--small")}
      </div>
      <nav
        className={classNames("menu-nav", {
          "bk-s--light": light === true,
          "bk-s--dark": light === false,
        })}
        aria-label="Navigation principale"
      >
        <ul className="menu-list">
          <li className="menu-list-link hvr-shutter-out-horizontal">
            <NavLink to="/" className={({ isActive }) => (isActive ? "active" : undefined)}>
              Accueil
            </NavLink>
          </li>
          <li className="menu-list-link">
            <NavLink to="/list" className={({ isActive }) => (isActive ? "active" : undefined)}>
              Articles
            </NavLink>
          </li>
        </ul>

        <Link to="/" className="menu-list-home" aria-label="Limit Break - Accueil">
          <img className="menu-list-logo" src={Logo} alt="" />
        </Link>

        <ul className="menu-list">
          <li className="menu-list-link">
            <NavLink to="/about" className={({ isActive }) => (isActive ? "active" : undefined)}>
              À propos
            </NavLink>
          </li>
          <li className="menu-list-link">
            <NavLink to="/contact" className={({ isActive }) => (isActive ? "active" : undefined)}>
              Contact
            </NavLink>
          </li>
        </ul>

        {themeButton("menu-theme--wide")}
      </nav>
    </div>
  );
};

export default Menu;
