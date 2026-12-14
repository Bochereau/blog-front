import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import classNames from 'classnames';
import { sendMessage } from "../../actions";

import Scene from './Scene';
import './style.scss';

const Contact = () => {
    const dispatch = useDispatch();
    
    const [formData, setFormData] = useState({
        pseudo: '',
        email: '',
        message: ''
    });
    const [availableHeight, setAvailableHeight] = useState(null);

    useEffect(() => {
        const computeHeight = () => {
            if (typeof window === 'undefined') {
                return;
            }
            if (window.innerWidth <= 1024) {
                setAvailableHeight(null);
                document.documentElement.style.removeProperty('--contact-available-height');
                return;
            }
            const menu = document.querySelector('.menu');
            const footer = document.querySelector('.footer');
            const menuHeight = menu?.offsetHeight || 0;
            const footerHeight = footer?.offsetHeight || 0;
            const freeSpace = window.innerHeight - menuHeight - footerHeight;
            const clampedSpace = Math.max(freeSpace, 560);
            const value = `${clampedSpace}px`;
            setAvailableHeight(value);
            document.documentElement.style.setProperty('--contact-available-height', value);
        };

        computeHeight();
        window.addEventListener('resize', computeHeight);
        return () => {
            window.removeEventListener('resize', computeHeight);
            document.documentElement.style.removeProperty('--contact-available-height');
        };
    }, []);

    const handleSubmit = (evt) => {
        evt.preventDefault();
        const { pseudo, email, message } = formData;
        if (pseudo !== '' && email !== '' && message !== '') {
            dispatch(sendMessage(pseudo, email, message));
            setFormData({ pseudo: '', email: '', message: '' });
        }
    };

    const handleChange = (evt) => {
        const { name, value } = evt.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value
        }));
    };

    const ready = formData.pseudo !== '' && formData.email !== '' && formData.message !== '';

    const fields = [
        { id: 'field-name', name: 'pseudo', label: 'Nom', type: 'text' },
        { id: 'field-email', name: 'email', label: 'Email', type: 'email' },
    ];

    return (
        <section
            className="contact"
            style={availableHeight ? { minHeight: availableHeight } : undefined}
        >
            <Scene />

            <div className="contact__panel">
                <h2 className="contact__heading">Contact</h2>
                <p className="contact__description">
                    Une question, une remarque, n’hésitez pas à me laisser un message et je vous
                    répondrai au plus vite.
                </p>

                <form className="contact-form" onSubmit={handleSubmit}>
                    {fields.map(({ id, name, label, type }) => (
                        <div
                            key={name}
                            className={classNames("contact-form__field", { "is-filled": formData[name] !== '' })}
                        >
                            <input
                                id={id}
                                type={type}
                                name={name}
                                maxLength="50"
                                placeholder=" "
                                className="contact-form__input"
                                value={formData[name]}
                                onChange={handleChange}
                            />
                            <label className="contact-form__label" htmlFor={id}>{label}</label>
                        </div>
                    ))}
                    <div
                        className={classNames("contact-form__field contact-form__field--message", {
                            "is-filled": formData.message !== ''
                        })}
                    >
                        <textarea
                            id="field-message"
                            name="message"
                            rows="5"
                            placeholder=" "
                            className="contact-form__input contact-form__textarea"
                            value={formData.message}
                            onChange={handleChange}
                        />
                        <label className="contact-form__label" htmlFor="field-message">Message</label>
                    </div>

                    <button
                        type="submit"
                        className="contact-form__submit"
                        disabled={!ready}
                    >
                        <span>Envoyer</span>
                        <svg viewBox="0 0 24 12" aria-hidden="true" focusable="false">
                            <path d="M0 6h21M16 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                    </button>
                </form>
            </div>
        </section>
    )
}

export default Contact;
