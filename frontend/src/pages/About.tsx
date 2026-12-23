import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Play, X } from 'lucide-react';
import Layout from '../components/layout/Layout';
import SEO from '../components/SEO';
import { useEnquiryPopup } from '../contexts/EnquiryPopupContext';
import { usePageContent } from '../hooks/usePageContent';
import '../styles/about.css';

const ease = [0.22, 1, 0.36, 1] as const;

const DEFAULT_MANIFESTO =
  'We make space for every kind of dancer. A place to find your rhythm, honour where movement comes from, and bring something of your own to the stage.';

const DEFAULT_STATS = [
  { number: '5,000+', label: 'Students' },
  { number: '15+', label: 'Production shows' },
  { number: 'All age groups', label: 'A place to begin' },
  { number: 'Classical to commercial', label: 'Every style, every story' },
];

const DEFAULT_CHAPTERS = [
  {
    number: '01',
    title: 'The Origin',
    text: 'GDP began with a simple belief: dance belongs to everyone. What started as a way to share movement has grown into a welcoming studio where people of all ages can learn, create, and find their confidence.',
  },
  {
    number: '02',
    title: 'Honouring roots, making room for what’s next',
    text: 'We hold space for the forms and traditions that came before us, while staying curious about the sounds and styles shaping dance today. The best of both worlds can share the same floor.',
  },
  {
    number: '03',
    title: 'The production vision',
    text: 'A class can become a performance, a rehearsal can become a film, and a group of dancers can become a cast. We bring the work to life on stage and on camera, together.',
  },
];

const DEFAULT_CRAFT_ITEMS = [
  {
    title: 'Choreography & Style',
    description: 'From the first count to the final formation, build a style that feels like yours. Rooted in technique, alive with personality.',
    image: 'photo-1508700115892-45ecd05ae2ad',
    alt: 'Dancer moving across a dark stage',
  },
  {
    title: 'Stage Presence',
    description: 'Learn to hold a room with intention, expression, and the confidence to take your place in the spotlight.',
    image: 'photo-1504609813442-a8924e83f76e',
    alt: 'Performers dancing together under stage lights',
  },
  {
    title: 'Dynamic Groove',
    description: 'Find the beat beneath the beat. Explore musicality, control, and the joy of moving with the whole track.',
    image: 'photo-1547153760-18fc86324498',
    alt: 'Dancer caught mid-movement',
  },
  {
    title: 'Live Productions',
    description: 'Take your practice beyond the studio with rehearsals, productions, and real moments in front of an audience.',
    image: 'photo-1501386761578-eac5c94b800a',
    alt: 'Live performance with a crowd and stage lighting',
  },
];

const DEFAULT_MENTORS = [
  {
    name: 'Garima',
    specialty: 'Founder & Artistic Director',
    image: 'photo-1534528741775-53994a69daeb',
    alt: 'Portrait placeholder for Garima, founder of GDP',
    className: 'about-mentor--founder',
  },
  {
    name: 'GDP Faculty',
    specialty: 'Bollywood & Contemporary',
    image: 'photo-1500648767791-00dcc994a43e',
    alt: 'Portrait placeholder for a GDP dance mentor',
    className: 'about-mentor--middle',
  },
  {
    name: 'Guest Choreographers',
    specialty: 'Hip-Hop & Commercial',
    image: 'photo-1531123897727-8f129e1688ce',
    alt: 'Portrait placeholder for a guest dance mentor',
    className: 'about-mentor--last',
  },
];

const DEFAULT_STUDIO_IMAGES = [
  {
    image: 'photo-1508700115892-45ecd05ae2ad',
    alt: 'Dancers rehearsing together in the studio',
    caption: 'Sprung wooden floors, made for the long run.',
  },
  {
    image: 'photo-1518611012118-696072aa579a',
    alt: 'A dancer practising a movement sequence',
    caption: 'Acoustic sound, tuned for every count.',
  },
  {
    image: 'photo-1492684223066-81342ee5ff30',
    alt: 'A camera and lights set up for a dance shoot',
    caption: 'In-house reel production, from rehearsal to final cut.',
  },
];

function imageUrl(id: string, width: number, height: number) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&h=${height}&q=85`;
}

function contentText(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value : fallback;
}

function contentRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

function contentItemText(
  content: Record<string, unknown>,
  field: string,
  index: number,
  key: string,
  fallback: string,
): string {
  const items = content[field];
  const item = Array.isArray(items) ? contentRecord(items[index]) : {};
  return contentText(item[key], fallback);
}

function contentImage(value: unknown, fallbackId: string, width: number, height: number): string {
  const source = contentText(value, '');
  if (!source) return imageUrl(fallbackId, width, height);
  if (/^(https?:)?\/\//i.test(source) || source.startsWith('/')) return source;
  return imageUrl(source, width, height);
}

function externalHref(value: unknown, fallback: string): string {
  const source = contentText(value, fallback);
  try {
    const url = new URL(source);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : fallback;
  } catch {
    return fallback;
  }
}

function showreelLabelLines(label: string): string[] {
  const explicitLines = label.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (explicitLines.length > 1) return explicitLines;
  const words = label.trim().split(/\s+/).filter(Boolean);
  return words.length > 1 ? [words[0], words.slice(1).join(' ')] : words;
}

function ManifestoWord({
  word,
  index,
  total,
  progress,
}: {
  word: string;
  index: number;
  total: number;
  progress: ReturnType<typeof useScroll>['scrollYProgress'];
}) {
  const start = index / total;
  const end = Math.min(start + 0.17, 1);
  const opacity = useTransform(progress, [start, end], [0.2, 1]);
  return <motion.span style={{ opacity }}>{word}{' '}</motion.span>;
}

function About() {
  const { openEnquiry } = useEnquiryPopup();
  const { content: cmsContent } = usePageContent('about');
  const manifestoRef = useRef<HTMLElement>(null);
  const [activeCraft, setActiveCraft] = useState(0);
  const [showreelOpen, setShowreelOpen] = useState(false);
  const { scrollYProgress } = useScroll({
    target: manifestoRef,
    offset: ['start 0.88', 'end 0.42'],
  });
  const text = (field: string, fallback: string) => contentText(cmsContent[field], fallback);
  const rowText = (field: string, index: number, key: string, fallback: string) =>
    contentItemText(cmsContent, field, index, key, fallback);
  const manifesto = text('manifestoText', DEFAULT_MANIFESTO);
  const words = manifesto.split(/\s+/);
  const heroImage = contentImage(
    cmsContent.heroImageUrl,
    'photo-1508700115892-45ecd05ae2ad',
    2400,
    1600,
  );
  const founderImage = contentImage(
    cmsContent.founderImageUrl,
    'photo-1508214751196-bcfd4ca60f91',
    950,
    1200,
  );
  const showreelUrl = text('heroVideoUrl', '/hero.mp4');
  const showreelLines = showreelLabelLines(text('showreelLabel', 'Watch showreel'));
  const stats = DEFAULT_STATS.map((stat, index) => ({
    number: rowText('stats', index, 'number', stat.number),
    label: rowText('stats', index, 'label', stat.label),
  }));
  const chapters = DEFAULT_CHAPTERS.map((chapter, index) => ({
    ...chapter,
    title: rowText('aboutChapters', index, 'title', chapter.title),
    text: rowText('aboutChapters', index, 'text', chapter.text),
  }));
  const craftItems = DEFAULT_CRAFT_ITEMS.map((item, index) => ({
    ...item,
    title: rowText('craftItems', index, 'title', item.title),
    description: rowText('craftItems', index, 'description', item.description),
    image: contentImage(
      rowText('craftItems', index, 'image', ''),
      item.image,
      720,
      1280,
    ),
    alt: rowText('craftItems', index, 'alt', item.alt),
  }));
  const mentors = DEFAULT_MENTORS.map((mentor, index) => ({
    ...mentor,
    name: rowText('mentors', index, 'name', mentor.name),
    specialty: rowText('mentors', index, 'specialty', mentor.specialty),
    image: contentImage(
      rowText('mentors', index, 'image', ''),
      mentor.image,
      900,
      1200,
    ),
    alt: rowText('mentors', index, 'alt', mentor.alt),
  }));
  const studioImages = DEFAULT_STUDIO_IMAGES.map((item, index) => ({
    ...item,
    image: contentImage(
      rowText('studioImages', index, 'image', ''),
      item.image,
      index === 0 ? 1500 : 900,
      index === 0 ? 900 : 1200,
    ),
    caption: rowText('studioImages', index, 'caption', item.caption),
    alt: rowText('studioImages', index, 'alt', item.alt),
  }));

  useEffect(() => {
    if (!showreelOpen) return undefined;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowreelOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [showreelOpen]);

  return (
    <Layout>
      <SEO pageTitle="About GDP | Garima Dance Productions" />

      <div className="about-page">
        <section className="about-hero" aria-labelledby="about-hero-title">
          <img
            className="about-hero__image"
            src={heroImage}
            alt=""
            fetchPriority="high"
          />
          <div className="about-hero__shade" />
          <div className="about-hero__content about-container max-w-7xl mx-auto">
            <div className="about-hero__copy">
              <p className="about-eyebrow about-hero__eyebrow">
                <span className="about-hero__eyebrow-accent" aria-hidden="true" />
                <span>{text('heroEyebrow', 'GARIMA DANCE PRODUCTIONS • GHAZIABAD').replace(/[·•]/g, '•')}</span>
              </p>
              <h1 id="about-hero-title" className="about-display">
                <span className="about-hero__title-line">{text('heroTitleLine1', 'MORE THAN DANCE.')}</span>
                <br className="about-hero__title-break" />
                <span className="about-hero__title-line">{text('heroTitleLine2', 'A LIVING STAGE.')}</span>
              </h1>
              <p className="about-hero__subtitle">
                A dance academy and production house creating performers for stage and screen.
              </p>
              <motion.button
                type="button"
                className="about-showreel-mobile"
                onClick={() => setShowreelOpen(true)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                aria-label="Watch the GDP showreel"
              >
                <span className="about-showreel-mobile__play" aria-hidden="true">
                  <Play size={15} fill="currentColor" />
                </span>
                <span className="about-showreel-mobile__text">
                  <span>Watch Showreel</span>
                  <small>Studio &amp; Stage Highlights</small>
                </span>
              </motion.button>
            </div>
            <motion.button
              type="button"
              className="about-showreel about-showreel--desktop"
              onClick={() => setShowreelOpen(true)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              aria-label="Watch the GDP showreel"
            >
              <motion.span
                className="about-showreel__ring"
                whileHover={{ rotate: 28 }}
                transition={{ duration: 0.6, ease }}
                aria-hidden="true"
              >
                <span className="about-showreel__play"><Play size={16} fill="currentColor" /></span>
              </motion.span>
              <span className="about-showreel__label">
                {showreelLines.map((line, index) => <span key={`${line}-${index}`}>{line}</span>)}
              </span>
            </motion.button>
            <div className="about-hero__bottom">
              <span className="about-hero__index">01 / ABOUT GDP</span>
              <div className="about-hero__scroll about-hero__scroll--mobile" aria-hidden="true">
                <span>SCROLL TO EXPLORE</span><ArrowDownRight size={17} strokeWidth={1.5} />
              </div>
            </div>
          </div>
          <div className="about-hero__scroll about-hero__scroll--desktop" aria-hidden="true">
            <span>SCROLL TO EXPLORE</span><ArrowDownRight size={17} strokeWidth={1.5} />
          </div>
        </section>

        <section className="about-manifesto about-container max-w-7xl mx-auto py-20 md:py-32" ref={manifestoRef}>
          <p className="about-eyebrow">{text('manifestoEyebrow', 'A STUDIO FOR EVERY STORY')}</p>
          <p className="about-manifesto__text" aria-label={manifesto}>
            {words.map((word, index) => (
              <ManifestoWord
                key={`${word}-${index}`}
                word={word}
                index={index}
                total={words.length}
                progress={scrollYProgress}
              />
            ))}
          </p>

          <div className="about-stats" aria-label="GDP at a glance">
            {stats.map((stat, index) => (
              <div className="about-stat" key={`${stat.number}-${index}`}>
                <strong>{stat.number}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="about-story about-container max-w-7xl mx-auto py-20 md:py-32" aria-labelledby="about-story-title">
          <div className="about-story__portrait">
            <figure className="about-founder-photo">
              <img
                src={founderImage}
                alt={text('founderImageAlt', 'Portrait representing Garima, founder and artistic director')}
                loading="lazy"
              />
              <figcaption>
                {text('founderName', 'Garima')}
                <span>— {text('founderRole', 'Founder & Artistic Director')}</span>
              </figcaption>
            </figure>
          </div>
          <div className="about-story__chapters">
            <p className="about-eyebrow">{text('storyEyebrow', 'THE PEOPLE BEHIND THE MOVEMENT')}</p>
            <h2 id="about-story-title" className="about-section-title">
              {text('storyTitleLine1', 'A story still')}<br />{text('storyTitleLine2', 'in motion.')}
            </h2>
            {chapters.map((chapter) => (
              <article className="about-chapter" key={chapter.number}>
                <span className="about-chapter__number">{chapter.number}</span>
                <div>
                  <h3>{chapter.title}</h3>
                  <p>{chapter.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="about-craft about-container max-w-7xl mx-auto py-20 md:py-32" aria-labelledby="about-craft-title">
          <div className="about-craft__heading">
            <div>
              <p className="about-eyebrow">{text('craftEyebrow', 'THE WAY WE MOVE')}</p>
              <h2 id="about-craft-title" className="about-section-title">{text('craftTitle', 'Our craft.')}</h2>
            </div>
            <p>Every class is a chance to discover<br />what your movement can say.</p>
          </div>

          <div className="about-craft__layout">
            <div className="about-craft__list">
              {craftItems.map((item, index) => (
                <button
                  type="button"
                  className={`about-craft-row${activeCraft === index ? ' is-active' : ''}`}
                  key={item.title}
                  onMouseEnter={() => setActiveCraft(index)}
                  onFocus={() => setActiveCraft(index)}
                  onClick={() => setActiveCraft(index)}
                  aria-expanded={activeCraft === index}
                  aria-controls={`craft-description-${index}`}
                >
                  <span className="about-craft-row__top">
                    <span className="about-craft-row__number">0{index + 1}</span>
                    <span className="about-craft-row__title">{item.title}</span>
                    <ArrowUpRight className="about-craft-row__arrow" size={20} strokeWidth={1.5} />
                  </span>
                  <AnimatePresence initial={false}>
                    {activeCraft === index && (
                      <motion.span
                        id={`craft-description-${index}`}
                        className="about-craft-row__description"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.35, ease }}
                      >
                        {item.description}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              ))}
            </div>

            <div className="about-craft__preview" aria-hidden="true">
              <AnimatePresence mode="wait">
                <motion.img
                  key={craftItems[activeCraft].image}
                  src={craftItems[activeCraft].image}
                  alt=""
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.99 }}
                  transition={{ duration: 0.45, ease }}
                  loading="lazy"
                />
              </AnimatePresence>
              <span>IN THE STUDIO · 0{activeCraft + 1}</span>
            </div>
          </div>
        </section>

        <section className="about-mentors about-container max-w-7xl mx-auto py-20 md:py-32" aria-labelledby="about-mentors-title">
          <div className="about-section-heading">
            <p className="about-eyebrow">{text('mentorsEyebrow', 'MEET THE MENTORS')}</p>
            <h2 id="about-mentors-title" className="about-section-title">
              {text('mentorsTitleLine1', 'Good people.')}<br />{text('mentorsTitleLine2', 'Great teachers.')}
            </h2>
          </div>
          <div className="about-mentors__grid grid grid-cols-1 md:grid-cols-3">
            {mentors.map((mentor) => (
              <article className={`about-mentor ${mentor.className}`} key={mentor.name}>
                <div className="about-mentor__image">
                  <img
                    src={mentor.image}
                    alt={mentor.alt}
                    loading="lazy"
                  />
                </div>
                <div className="about-mentor__meta">
                  <h3>{mentor.name}</h3>
                  <p>{mentor.specialty}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="about-tour about-container max-w-7xl mx-auto py-20 md:py-32" aria-labelledby="about-tour-title">
          <div className="about-tour__heading">
            <div>
              <p className="about-eyebrow">{text('tourEyebrow', 'A LITTLE LOOK AROUND')}</p>
              <h2 id="about-tour-title" className="about-section-title">{text('tourTitle', 'Inside the studio.')}</h2>
            </div>
            <p>
              {text('tourDescription', 'Come as you are.\nThere’s room for you here.').split('\n').map((line, index, lines) => (
                <span key={`${line}-${index}`}>{line}{index < lines.length - 1 && <br />}</span>
              ))}
            </p>
          </div>
          <div className="about-tour__grid">
            {studioImages.map((item, index) => (
              <figure className={`about-tour__image about-tour__image--${index + 1}`} key={item.caption}>
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                />
                <figcaption>{item.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="about-cta">
          <div className="about-cta__inner about-container max-w-7xl mx-auto">
            <p className="about-eyebrow">{text('ctaEyebrow', 'YOUR NEXT CHAPTER STARTS HERE')}</p>
            <h2 className="about-display">
              {text('ctaTitleLine1', 'STEP INTO')}<br />{text('ctaTitleLine2', 'THE STUDIO.')}
            </h2>
            <div className="about-cta__actions">
              <button
                type="button"
                className="about-button about-button--primary"
                onClick={() => openEnquiry({ purpose: 'trial', topic: 'a trial class at GDP' })}
              >
                {text('ctaButtonText', 'Book a Trial Class')} <ArrowUpRight size={18} />
              </button>
              <a
                className="about-location-link"
                href={externalHref(
                  cmsContent.ctaLocationUrl,
                  'https://www.google.com/maps/search/?api=1&query=Garima+Dance+Productions+Ghaziabad',
                )}
                target="_blank"
                rel="noreferrer"
              >
                {text('ctaLocationText', 'Visit our Ghaziabad studio')} <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </section>
      </div>

      <AnimatePresence>
        {showreelOpen && (
          <motion.div
            className="about-showreel-modal"
            role="dialog"
            aria-modal="true"
            aria-label="GDP showreel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setShowreelOpen(false);
            }}
          >
            <motion.div
              className="about-showreel-modal__content"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.35, ease }}
            >
              <button
                type="button"
                className="about-showreel-modal__close"
                onClick={() => setShowreelOpen(false)}
                aria-label="Close showreel"
              >
                <X size={22} />
              </button>
              <video src={showreelUrl} controls autoPlay playsInline aria-label="Garima Dance Productions showreel" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}

export default About;
