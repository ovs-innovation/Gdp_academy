import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ShareActions from '../common/ShareActions';
import LazyImage from '../common/LazyImage';

export interface WorkshopItem {
  _id?: string;
  id?: string;
  slug?: string | { en?: string; [key: string]: string };
  name?: string | { en?: string;[key: string]: string };
  danceStyle?: string;
  DanceStyle?: string;
  category?: string;
  level?: string;
  venue?: string;
  instructorName?: string;
  workshopDate?: string;
  workshopTime?: string;
  workshopEndTime?: string;
  price?: number | string;
  description?: string | { en?: string;[key: string]: string };
  workshopBanner?: string;
  image?: string;
  zoomLink?: string;
  highlights?: Array<string | { en?: string }>;
  curriculum?: Array<{ title?: string | { en?: string }; description?: string | { en?: string } }>;
  faqs?: Array<{ question?: string | { en?: string }; answer?: string | { en?: string } }>;
}

export const defaultWorkshops: WorkshopItem[] = [
  {
    _id: 'default-1',
    name: 'Bollywood Masterclass',
    danceStyle: 'Bollywood',
    workshopDate: '2026-04-15',
    workshopTime: '10:00 AM - 02:00 PM',
    price: 999,
    description:
      'High-energy Bollywood choreography, expressions, and stage presence with GDP mentors.',
    workshopBanner:
      'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1200&q=85',
  },
  {
    _id: 'default-2',
    name: 'Wedding Choreography Intensive',
    danceStyle: 'Wedding',
    workshopDate: '2026-04-22',
    workshopTime: '03:00 PM - 07:00 PM',
    price: 1499,
    description:
      'Custom sangeet routines, couple choreography, and family performance prep.',
    workshopBanner:
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
  },
  {
    _id: 'default-3',
    name: 'Contemporary Flow Workshop',
    danceStyle: 'Contemporary',
    workshopDate: '2026-05-05',
    workshopTime: '11:00 AM - 04:00 PM',
    price: 1299,
    description:
      'Fluid movement, floorwork, improvisation, and emotive choreography.',
    workshopBanner:
      'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=1200&q=85',
  },
  {
    _id: 'default-4',
    name: 'Freestyle & Hip-Hop Groove',
    danceStyle: 'Hip-Hop',
    workshopDate: '2026-05-12',
    workshopTime: '04:00 PM - 07:30 PM',
    price: 899,
    description:
      'The energy of the streets, musicality, and freedom of expression — build confidence in every groove.',
    workshopBanner:
      'https://images.unsplash.com/photo-1504609813442-a8924e83f76e?auto=format&fit=crop&w=1200&q=85',
  },
];

const imageFallback =
  'https://images.unsplash.com/photo-1540324155974-7523202daa3f?auto=format&fit=crop&w=1200&q=85';

interface WorkshopCardProps {
  workshop: WorkshopItem;
  index?: number;
  variant?: 'default' | 'cw';
}

const ClockIcon = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const WorkshopCard: React.FC<WorkshopCardProps> = ({
  workshop,
  index = 0,
  variant = 'default',
}) => {
  const navigate = useNavigate();
  const title =
    typeof workshop.name === 'string'
      ? workshop.name
      : workshop.name?.en || 'Workshop';
  const style = workshop.danceStyle || workshop.DanceStyle || workshop.category || 'Workshop';
  const rawSlug = typeof workshop.slug === 'string' ? workshop.slug : workshop.slug?.en;
  const slugValue =
    rawSlug ||
    workshop._id ||
    workshop.id ||
    title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const detailHref = `/workshops/${slugValue}`;

  const parsedDate = workshop.workshopDate ? new Date(workshop.workshopDate) : null;
  const hasValidDate = parsedDate !== null && !Number.isNaN(parsedDate.getTime());

  const dateChip = hasValidDate
    ? {
      month: parsedDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
      day: parsedDate.toLocaleDateString('en-US', { day: '2-digit' }),
      year: parsedDate.getFullYear(),
    }
    : { month: 'SOON', day: 'LIVE', year: '2026' };

  const formatDate = (value?: string) => {
    if (!value) return 'TBA';
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;
    return parsed.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };
  const date = formatDate(workshop.workshopDate);
  const time = (workshop.workshopTime || '').trim() || 'TBA';
  const priceText =
    typeof workshop.price === 'number'
      ? new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
      }).format(workshop.price)
      : workshop.price || 'Free';
  const image = workshop.workshopBanner || workshop.image || imageFallback;
  const desc =
    typeof workshop.description === 'string'
      ? workshop.description
      : workshop.description?.en || 'Join this live session with GDP mentors.';
  const openWorkshopDetail = () => {
    navigate(detailHref);
  };

  const shortDate = hasValidDate
    ? parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
    : 'Dates TBA';

  if (variant === 'cw') {
    return (
      <motion.article
        layout
        className="wsh-cw-card"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.15) }}
      >
        <div className="wsh-cw-card__media">
          <LazyImage
            src={image}
            alt={title}
            rootMargin="200px"
            onError={(e) => {
              e.currentTarget.src = imageFallback;
            }}
          />
          <span className="wsh-cw-card__price">{priceText}</span>
        </div>

        <div className="wsh-cw-card__body">
          <span className="wsh-cw-card__tag">{style}</span>
          <h3 className="wsh-cw-card__title">{title}</h3>
          <p className="wsh-cw-card__desc">{desc}</p>
          <div className="wsh-cw-card__meta">
            <span>{date}</span>
            <span>{time}</span>
          </div>
          <Link to={detailHref} className="wsh-cw-card__btn" style={{ textDecoration: 'none', textAlign: 'center' }}>
            View Details
          </Link>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      layout
      className="wsh3-col"
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.22), ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="wsh3-col__top">
        <div className="wsh3-col__meta-bar">
          <span className="wsh3-col__style">{style}</span>
          <span className="wsh3-col__date-price">
            {shortDate} &middot; <strong>{priceText}</strong>
          </span>
        </div>

        <h3 className="wsh3-col__title">
          <Link to={detailHref} style={{ color: 'inherit', textDecoration: 'none' }}>
            {title}
          </Link>
        </h3>
        <p className="wsh3-col__desc">{desc}</p>

        <div className="wsh3-col__actions">
          <Link to={detailHref} className="wsh3-col__btn" style={{ textDecoration: 'none' }}>
            View Details
          </Link>

          {workshop.zoomLink && (
            <a
              href={workshop.zoomLink}
              target="_blank"
              rel="noopener noreferrer"
              className="wsh3-col__zoom"
            >
              Zoom Live ↗
            </a>
          )}

          <div className="wsh3-col__share">
            <ShareActions
              title={title}
              text={`Check out this GDP workshop: ${title}`}
              path="/workshops"
              compact
            />
          </div>
        </div>
      </div>

      <div
        className="wsh3-col__media"
        onClick={openWorkshopDetail}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openWorkshopDetail();
          }
        }}
        aria-label={`View ${title} details`}
      >
        <div className="wsh3-col__clouds" aria-hidden="true" />
        <LazyImage
          src={image}
          alt={title}
          rootMargin="200px"
          onError={(e) => {
            e.currentTarget.src = imageFallback;
          }}
        />
        <span className="wsh3-col__time-badge" aria-label={`Scheduled ${dateChip.month} ${dateChip.day} ${time}`}>
          <ClockIcon />
          <span>{time}</span>
        </span>
      </div>
    </motion.article>
  );
};

export default WorkshopCard;
