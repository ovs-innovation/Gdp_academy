import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Layout from '../components/layout/Layout';
import SEO from '../components/SEO';
import IframeTouchShield from '../components/common/IframeTouchShield';
import { getGalleryItems, getPageContentBySlug } from '../services/cmsService';
import {
  resolvePublicMediaUrl,
  isDirectVideoUrl,
  isYoutubeUrl,
  getYoutubeEmbedUrl,
} from '../utils/mediaUrl';
import '../styles/gallery.css';

interface GalleryMedia {
  id: string | number;
  url: string;
  rawUrl?: string;
  title: string;
  category: string;
  size: string;
  type: 'image' | 'video';
  albumId?: string;
  albumTitle?: string;
  isAlbumCover?: boolean;
  order?: number;
}

interface GalleryCard extends GalleryMedia {
  albumItems: GalleryMedia[];
}

const DEFAULT_GALLERY: GalleryMedia[] = [
  {
    id: 1,
    url: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&q=80',
    title: 'Kathak Classical Performance - Annual Recital',
    category: 'Classical',
    size: 'large',
    type: 'image',
  },
  {
    id: 2,
    url: 'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=800&q=80',
    title: 'Contemporary Fusion Workshop in Progress',
    category: 'Contemporary',
    size: 'tall',
    type: 'image',
  },
  {
    id: 3,
    url: 'https://images.unsplash.com/photo-1535525153412-5a42439a210d?auto=format&fit=crop&w=800&q=80',
    title: 'Bollywood High-Energy Class Celebration',
    category: 'Bollywood',
    size: 'standard',
    type: 'image',
  },
  {
    id: 4,
    url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80',
    title: 'Folk Dance Celebrations - Navratri Special',
    category: 'Folk',
    size: 'wide',
    type: 'image',
  },
  {
    id: 5,
    url: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&q=80',
    title: 'Crew Showcase',
    category: 'Competition',
    size: 'standard',
    type: 'image',
  },
  {
    id: 6,
    url: 'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=800&q=80',
    title: 'Contemporary Flow',
    category: 'Choreography',
    size: 'tall',
    type: 'image',
  },
  {
    id: 7,
    url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80',
    title: 'Breakdance Battle',
    category: 'Underground',
    size: 'wide',
    type: 'image',
  },
];

const DEFAULT_HERO_TITLE = 'THE ARCHIVE';
const DEFAULT_HERO_SUBTITLE = 'Raw emotion and precision';

const createGalleryCards = (items: GalleryMedia[]): GalleryCard[] => {
  const cards: GalleryCard[] = [];
  const albums = new Map<string, GalleryCard>();

  items.forEach((item) => {
    if (!item.albumId) {
      cards.push({ ...item, albumItems: [item] });
      return;
    }

    const album = albums.get(item.albumId);
    if (album) {
      album.albumItems.push(item);
      return;
    }

    const card = { ...item, albumItems: [item] };
    albums.set(item.albumId, card);
    cards.push(card);
  });

  albums.forEach((album) => {
    const sortedItems = [...album.albumItems].sort((a, b) => {
      if (a.isAlbumCover !== b.isAlbumCover) return a.isAlbumCover ? -1 : 1;
      return (a.order ?? 0) - (b.order ?? 0);
    });
    const cover = sortedItems[0];
    album.albumItems = sortedItems;
    album.url = cover.url;
    album.rawUrl = cover.rawUrl;
    album.type = cover.type;
    album.title = cover.albumTitle || cover.title;
    album.category = cover.category;
    album.size = cover.size;
  });

  return cards;
};

const Gallery: React.FC = () => {
  const [galleryItems, setGalleryItems] = useState<GalleryCard[]>(() =>
    createGalleryCards(DEFAULT_GALLERY),
  );
  const [loading, setLoading] = useState(true);
  const [heroTitle, setHeroTitle] = useState(DEFAULT_HERO_TITLE);
  const [heroSubtitle, setHeroSubtitle] = useState(DEFAULT_HERO_SUBTITLE);
  const [heroReady, setHeroReady] = useState(true);
  const [activePhoto, setActivePhoto] = useState<GalleryCard | null>(null);

  useEffect(() => {
    getPageContentBySlug('gallery')
      .then((page) => {
        const content = page?.content;
        if (!content) return;
        if (content.heroTitle) setHeroTitle(content.heroTitle);
        if (content.heroSubtitle) setHeroSubtitle(content.heroSubtitle);
      })
      .catch(() => {})
      .finally(() => setHeroReady(true));

    getGalleryItems()
      .then((items) => {
        if (items && items.length > 0) {
          const sizes = ['large', 'tall', 'standard', 'wide', 'standard', 'tall', 'wide'];
          const mapped: GalleryMedia[] = items.map((item, index) => {
            const title = typeof item.caption === 'string' ? item.caption : 'Dance Performance';
            return {
              id: item._id || index,
              url: resolvePublicMediaUrl(item.url),
              rawUrl: item.url,
              title,
              category: item.albumTitle || (item.type === 'video' ? 'Video Showcase' : 'Live Recital'),
              size: sizes[index % sizes.length],
              type: item.type,
              albumId: item.albumId,
              albumTitle: item.albumTitle,
              isAlbumCover: item.isAlbumCover,
              order: item.order,
            };
          });
          setGalleryItems(createGalleryCards(mapped));
        } else {
          setGalleryItems(DEFAULT_GALLERY.map((item) => ({ ...item, albumItems: [item] })));
        }
      })
      .catch(() => {
        setGalleryItems(DEFAULT_GALLERY.map((item) => ({ ...item, albumItems: [item] })));
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!activePhoto) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActivePhoto(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [activePhoto]);

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemFade = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <Layout>
      <SEO pageTitle="Gallery" />

      <div className="gallery-page-wrapper">
        <section className="gal-hero-section">
          <div className="gal-ambient-bg"></div>
          <motion.h1
            className="gal-hero-title"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            {!heroReady ? (
              <span className="home-skel" style={{ display: 'inline-block', height: 48, width: 280 }} />
            ) : heroTitle.includes(' ') ? (
              <>
                {heroTitle.split(' ').slice(0, -1).join(' ')} <span>{heroTitle.split(' ').slice(-1)[0]}</span>
              </>
            ) : (
              heroTitle
            )}
          </motion.h1>
          <motion.div
            className="gal-hero-subtitle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 1 }}
          >
            {!heroReady ? (
              <span className="home-skel" style={{ display: 'block', height: 16, width: 240, margin: '0 auto' }} />
            ) : (
              heroSubtitle
            )}
          </motion.div>
        </section>

        <section className="container">
          {loading ? (
            <p className="gal-loading">Loading gallery…</p>
          ) : galleryItems.length === 0 ? (
            <p className="gal-loading">No gallery items yet. Add photos/videos from the admin panel.</p>
          ) : (
            <motion.div
              className="gal-bento-grid"
              initial="visible"
              animate="visible"
              variants={staggerContainer}
            >
              {galleryItems.map((item) => {
                const youtubeEmbed = isYoutubeUrl(item.url) ? getYoutubeEmbedUrl(item.rawUrl || item.url) : null;
                const showVideo = item.type === 'video' || isDirectVideoUrl(item.url);

                return (
                  <motion.div
                    key={item.id}
                    className={`gal-item ${item.size}`}
                    variants={itemFade}
                    role="button"
                    tabIndex={0}
                    aria-label={`Open ${item.title}${item.albumItems.length > 1 ? ` album, ${item.albumItems.length} photos` : ''}`}
                    onClick={() => setActivePhoto(item)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setActivePhoto(item);
                      }
                    }}
                  >
                    {youtubeEmbed ? (
                      <>
                        <iframe
                          src={youtubeEmbed}
                          title={item.title}
                          className="gal-image gal-youtube"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                        <IframeTouchShield resetKey={item.id} />
                      </>
                    ) : showVideo ? (
                      <video src={item.url} className="gal-image" autoPlay loop muted playsInline />
                    ) : (
                      <img src={item.url} alt={item.title} className="gal-image" loading="lazy" />
                    )}
                    <div className="gal-overlay">
                      <h3 className="gal-item-title">{item.title}</h3>
                      <div className="gal-item-category">
                        {item.albumItems.length > 1 ? `${item.albumItems.length} photos · ${item.category}` : item.category}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </section>
      </div>

      {activePhoto && (
        <div className="gal-dialog-backdrop" onClick={() => setActivePhoto(null)}>
          <section
            className="gal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gal-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="gal-dialog-header">
              <div>
                <span className="gal-dialog-eyebrow">Event album</span>
                <h2 id="gal-dialog-title">{activePhoto.title}</h2>
                <p>
                  {activePhoto.category}
                </p>
              </div>
              <div className="gal-dialog-header-actions">
                <span className="gal-dialog-count">
                  {String(activePhoto.albumItems.length).padStart(2, '0')}
                  <span>{activePhoto.albumItems.length === 1 ? 'photo' : 'photos'}</span>
                </span>
              <button
                type="button"
                className="gal-dialog-close"
                onClick={() => setActivePhoto(null)}
                aria-label="Close gallery"
              >
                ×
              </button>
              </div>
            </header>
            <div className={`gal-dialog-grid${activePhoto.albumItems.length === 1 ? ' single' : activePhoto.albumItems.length === 2 ? ' two-up' : ' featured-layout'}`}>
              {activePhoto.albumItems.map((media, index) => {
                const youtubeEmbed = isYoutubeUrl(media.url)
                  ? getYoutubeEmbedUrl(media.rawUrl || media.url)
                  : null;
                const showVideo = media.type === 'video' || isDirectVideoUrl(media.url);

                return (
                  <figure key={media.id} className={`gal-dialog-media${index === 0 && activePhoto.albumItems.length > 2 ? ' featured' : ''}`}>
                    {youtubeEmbed ? (
                      <iframe
                        src={youtubeEmbed}
                        title={media.title}
                        className="gal-dialog-video"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : showVideo ? (
                      <video src={media.url} className="gal-dialog-video" controls playsInline />
                    ) : (
                      <img src={media.url} alt={media.title} loading="lazy" />
                    )}
                    {media.title && <figcaption>{media.title}</figcaption>}
                  </figure>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </Layout>
  );
};

export default Gallery;
