import React, { useState, useEffect } from "react";
import parse, { domToReact } from 'html-react-parser';
import classNames from "classnames";

import { reverseDate, DEFAULT_CONTEXT_TITLE, DEFAULT_FIRST_CONTACT_TITLE } from "../../utils";
import { getPostBackground, getPostTextTones } from "../../utils/postBackground";
import enluminureCorner from "../../assets/image/enluminure_corner.png";
import './style.scss';

import PostBackdrop from "../PostBackdrop";
import InteractiveStoryPlayer from "../InteractiveStory/InteractiveStoryPlayer";

const Post = ({
  title,
  subtitle,
  mainImage,
  mainImageSmall,
  mainImageMedium,
  mainImageLarge,
  publishedAt,
  author,
  introduction,
  context,
  contextTitle,
  body,
  firstContact,
  firstContactTitle,
  conclusion,
  themes,
  ...post
}) => {
  const background = getPostBackground(post);
  const hasBackground = Boolean(background.backgroundColor);
  const textTones = getPostTextTones(background);

  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImages, setModalImages] = useState([]);
  const [modalCaptions, setModalCaptions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const openModal = (images, captions, index) => {
    setModalImages(images);
    setModalCaptions(captions || []);
    setCurrentIndex(index);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalImages([]);
    setModalCaptions([]);
    setCurrentIndex(0);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + modalImages.length) % modalImages.length);
  };

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % modalImages.length);
  };

  // Gestionnaire pour fermer la modal en cliquant en dehors de l'image
  const handleModalClick = (e) => {
    // Fermer seulement si on clique sur le conteneur de la modal (pas sur l'image)
    if (e.target.classList.contains('modal-image')) {
      closeModal();
    }
  };

  // Gestionnaire pour fermer avec la touche Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isModalOpen) {
        closeModal();
      }
    };

    if (isModalOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isModalOpen]);

  useEffect(() => {
    const handleScroll = () => {
      const article = document.querySelector(".post-content");
      if (!article) return;

      const articleHeight = article.offsetHeight;
      const windowHeight = window.innerHeight;

      const scrollTop = window.scrollY;
      const scrollPosition = scrollTop - article.offsetTop;
      const totalScrollable = articleHeight - windowHeight;

      const progress = Math.min(100, Math.max(0, (scrollPosition / totalScrollable) * 100));

      const progressBar = document.getElementById("reading-progress");
      if (progressBar) {
        progressBar.style.width = `${progress}%`;
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fonction pour traiter les images et légendes d'une section
  const processImagesData = (section) => {
    // Si section.images est un tableau d'objets avec url et caption
    if (section.images && section.images.length > 0) {
      const firstImage = section.images[0];
      
      // Nouveau format : tableau d'objets {url, caption}
      if (typeof firstImage === 'object' && firstImage.url) {
        return {
          urls: section.images.map(img => img.url),
          captions: section.images.map(img => img.caption || ''),
          hasIndividualCaptions: section.images.some(img => img.caption)
        };
      }
      
      // Ancien format : tableau d'URLs
      if (typeof firstImage === 'string') {
        return {
          urls: section.images,
          captions: section.imageCaptions || [],
          hasIndividualCaptions: section.imageCaptions && section.imageCaptions.length > 0
        };
      }
    }
    
    return { urls: [], captions: [], hasIndividualCaptions: false };
  };

  // Options pour le parser HTML afin de gérer les images inline et le formatage (gras/italique)
  const parseOptions = {
    replace: (domNode) => {
      // Si c'est une image, on la remplace pour ajouter le comportement de la modale
      if (domNode.name === 'img' && domNode.attribs) {
        const { src, alt, width, height } = domNode.attribs;
        return (
          <img
            src={src}
            alt={alt || ''}
            className="post-content-image inline-image"
            onClick={() => openModal([src], [alt || ''], 0)}
            style={{
              cursor: 'pointer',
              maxWidth: '100%',
              height: height || 'auto',
              width: width || 'auto',
              display: 'block',
              margin: '1rem auto'
            }}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
          />
        );
      }
      // S'assurer que gras et italique (Quill/HTML) sont bien rendus
      if (domNode.name === 'strong' || domNode.name === 'b') {
        return <strong>{domNode.children?.length ? domToReact(domNode.children, parseOptions) : null}</strong>;
      }
      if (domNode.name === 'em' || domNode.name === 'i') {
        return <em>{domNode.children?.length ? domToReact(domNode.children, parseOptions) : null}</em>;
      }
    }
  };

  return (
    <article
      className={classNames("post", {
        "post--backdrop": hasBackground,
        "post--shapes": hasBackground && background.backgroundShapes.length > 0,
      })}
      data-tone-light={textTones?.light}
      data-tone-dark={textTones?.dark}
    >
      {hasBackground && <PostBackdrop settings={background} />}
      <div className="reading-progress-container">
        <div className="reading-progress-bar" id="reading-progress" />
      </div>      
      <div className="post-header">
        {(mainImage || mainImageMedium || mainImageLarge) && (
          <img
            className="post-header-img"
            src={mainImageLarge || mainImageMedium || mainImage}
            srcSet={[
              mainImageSmall ? `${mainImageSmall} 700w` : null,
              mainImageMedium ? `${mainImageMedium} 1400w` : null,
              mainImageLarge ? `${mainImageLarge} 2200w` : null,
            ]
              .filter(Boolean)
              .join(", ") || undefined}
            sizes="(max-width: 600px) 100vw,
                   (max-width: 1200px) 90vw,
                   1400px"
            alt={title}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        )}
        <h3 className="post-header-title">
          {title}
        </h3>
        <span className="post-header-triangle"></span>
      </div>

      <h4 className="post-subtitle">{subtitle}</h4>

      <p className="post-info">
        Publié le <time className="post-info-date" dateTime={publishedAt}>{publishedAt && reverseDate(publishedAt)}</time> par <em className="post-info-author">{author}</em>
      </p>

      {themes && (
        <div className="post-tags">
          {themes.map(theme => (
            <span key={theme._id} className="post-tags-item" style={{ backgroundColor: theme.color }}>
              {theme.name}
            </span>
          ))}
        </div>
      )}

      <div className="post-content">
        <div className="post-content-intro-wrapper">
          <img 
            src={enluminureCorner} 
            alt="" 
            className="post-content-intro-decoration post-content-intro-decoration--top-left"
          />
          <img 
            src={enluminureCorner} 
            alt="" 
            className="post-content-intro-decoration post-content-intro-decoration--top-right"
          />
          <p className="post-content-intro" style={{ whiteSpace: 'pre-line' }}>{parse(introduction)}</p>
        </div>

        {context ? (
          <div className="post-content-context">
            <div className="post-content-context-title">
              <p className="post-content-context-title-text">{contextTitle?.trim() || DEFAULT_CONTEXT_TITLE}</p>
              <span className="post-content-context-title-triangle"></span>
            </div>
            <div className="post-content-context-text" style={{ whiteSpace: 'pre-line' }}>{parse(context, parseOptions)}</div>
          </div>
        ) : (
          <span className="post-content-separator"></span>
        )}

        {body && body.map((section, index) => {
          // Normalisation pour supporter l'ancienne (1 section = texte + images) et la nouvelle structure (1 section = N paragraphes)
          const paragraphs = (section.paragraphs && section.paragraphs.length > 0) ? section.paragraphs : [{ 
            text: section.text, 
            images: section.images, 
            generalCaption: section.generalCaption,
            imagePosition: "bottom"
          }];
          
          return (
            <div className="post-content-section">
              {section.subtitle && 
                <div className="post-content-subtitle">
                  <h4 className="post-content-subtitle-text">{parse(section.subtitle)}</h4>
                  <span className="post-content-subtitle-triangle"></span>
                </div>
              }
              
              {paragraphs.map((paragraph, pIndex) => {
                const { urls, captions, hasIndividualCaptions } =
                  processImagesData(paragraph);

                const imagePosition = paragraph.imagePosition || "bottom";

                return (
                  <div
                    key={pIndex}
                    className={`post-content-paragraph layout-${imagePosition}`}
                  >
                    {paragraph.interactive ? (
                      <InteractiveStoryPlayer
                        key={`${paragraph.interactiveStory?.startNodeId || "story"}-${pIndex}`}
                        story={paragraph.interactiveStory}
                      />
                    ) : (
                      <>
                        {paragraph.text && (
                          <div className="post-content-section-body">
                            <div
                              className="post-content-section-text"
                              style={{ whiteSpace: "pre-line" }}
                            >
                              {paragraph.text
                                ? parse(paragraph.text, parseOptions)
                                : ""}
                            </div>
                          </div>
                        )}

                        {urls.length > 0 && (
                          <div className={`post-content-images has-${urls.length}`}>
                            {urls.map((url, idx) => (
                              <div key={idx} className="post-content-image-container">
                                <img
                                  src={url}
                                  alt={captions[idx] || `illustration-${idx}`}
                                  className="post-content-image"
                                  onClick={() => openModal(urls, captions, idx)}
                                  loading="lazy"
                                  decoding="async"
                                />

                                {captions[idx] && (
                                  <p className="post-content-image-caption">
                                    {parse(captions[idx])}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {urls.length > 0 &&
                          !hasIndividualCaptions &&
                          paragraph.generalCaption && (
                            <p className="post-content-images-general-caption">
                              {parse(paragraph.generalCaption)}
                            </p>
                          )}
                      </>
                    )}
                  </div>
                );
              })}
              
            </div>
          );
        })}

        {firstContact ? (
          <div className="post-content-contact">
            <div className="post-content-contact-title">
              <p className="post-content-contact-title-text">{firstContactTitle?.trim() || DEFAULT_FIRST_CONTACT_TITLE}</p>
              <span className="post-content-contact-title-triangle"></span>
            </div>
            <div className="post-content-contact-text" style={{ whiteSpace: 'pre-line' }}>{parse(firstContact, parseOptions)}</div>
          </div>
        ) : (
          <span className="post-content-separator"></span>
        )}

        <div className="post-content-outro-wrapper">
          <img 
            src={enluminureCorner} 
            alt="" 
            className="post-content-outro-decoration post-content-outro-decoration--bottom-left"
          />
          <img 
            src={enluminureCorner} 
            alt="" 
            className="post-content-outro-decoration post-content-outro-decoration--bottom-right"
          />
          <p className="post-content-outro" style={{ whiteSpace: 'pre-line' }}>{parse(conclusion)}</p>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-image" onClick={handleModalClick}>
          <button className="close-btn" onClick={closeModal}>×</button>
          {modalImages.length > 1 && (
            <button className="prev-btn" onClick={prevImage}>‹</button>
          )}
          <div className="modal-image-container">
            <img src={modalImages[currentIndex]} alt="image large" />
            {modalCaptions[currentIndex] && (
              <p className="modal-image-caption">{parse(modalCaptions[currentIndex])}</p>
            )}
          </div>
          {modalImages.length > 1 && (
            <button className="next-btn" onClick={nextImage}>›</button>
          )}
        </div>
      )}
    </article>
  )
};

export default Post;