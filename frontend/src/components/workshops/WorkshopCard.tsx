import React from 'react';
import { motion } from 'framer-motion';
import ShareActions from '../common/ShareActions';
import LazyImage from '../common/LazyImage';
import { useEnquiryPopup } from '../../contexts/EnquiryPopupContext';
import { programFromLabel } from '../../lib/trialEnquiry';

export interface WorkshopItem {
  _id?: string;
  id?: string;
  name?: string | { en?: string; [key: string]: string };
  danceStyle?: string;
  DanceStyle?: string;
  workshopDate?: string;
  workshopTime?: string;
  price?: number | string;
  description?: string | { en?: string; [key: string]: string };
  workshopBanner?: string;
  image?: string;
  zoomLink?: string;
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
];

const imageFallback =
  'https://images.unsplash.com/photo-1540324155974-7523202daa3f?auto=format&fit=crop&w=1200&q=85';

interface WorkshopCardProps {
  workshop: WorkshopItem;
  index?: number;
  variant?: 'default' | 'cw';
}

const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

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
  const { openEnquiry } = useEnquiryPopup();
  const title =
    typeof workshop.name === 'string'
      ? workshop.name
      : workshop.name?.en || 'Workshop';
  const style = workshop.danceStyle || workshop.DanceStyle || 'Workshop';

  const parsedDate = workshop.workshopDate ? new Date(workshop.workshopDate) : null;
  const hasValidDate = parsedDate !== null && !Number.isNaN(parsedDate.getTime());

  const dateChip = hasValidDate
    ? {
        month: parsedDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
        day: parsedDate.toLocaleDateString('en-US', { day: '2-digit' }),
      }
    : null;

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
  const bookWorkshop = () => {
    openEnquiry({
      purpose: 'service',
      topic: title,
      program: programFromLabel(title, style),
    });
  };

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
          <button type="button" className="wsh-cw-card__btn" onClick={bookWorkshop}>
            Book Now
          </button>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      layout
      className="wsh-event-card"
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.07, 0.24), ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="wsh-event-card__glow" aria-hidden="true" />
      <div className="wsh-event-card__media">
        <LazyImage
          src={image}
          alt={title}
          rootMargin="200px"
          onError={(e) => {
            e.currentTarget.src = imageFallback;
          }}
        />
        <div className="wsh-event-card__shade" aria-hidden="true" />

        {dateChip && (
          <div className="wsh-event-card__cal" aria-label={`Scheduled ${date}`}>
            <span className="wsh-event-card__cal-month">{dateChip.month}</span>
            <span className="wsh-event-card__cal-day">{dateChip.day}</span>
          </div>
        )}

        <span className="wsh-event-card__price">{priceText}</span>
        <span className="wsh-event-card__live">
          <span className="wsh-event-card__live-dot" />
          Live Session
        </span>
      </div>

      <div className="wsh-event-card__body">
        <span className="wsh-event-card__tag">{style}</span>
        <h3 className="wsh-event-card__title">{title}</h3>
        <p className="wsh-event-card__desc">{desc}</p>

        <div className="wsh-event-card__meta">
          <div className="wsh-event-card__meta-item">
            <span className="wsh-event-card__meta-label">
              <CalendarIcon /> Date
            </span>
            <strong>{date}</strong>
          </div>
          <div className="wsh-event-card__meta-item">
            <span className="wsh-event-card__meta-label">
              <ClockIcon /> Time
            </span>
            <strong>{time}</strong>
          </div>
        </div>

        <div className="wsh-event-card__actions">
          <button type="button" className="wsh-event-card__btn" onClick={bookWorkshop}>
            <span>Book Your Spot</span>
            <span className="wsh-btn-arrow" aria-hidden="true">→</span>
          </button>
          {workshop.zoomLink && (
            <a
              href={workshop.zoomLink}
              target="_blank"
              rel="noopener noreferrer"
              className="wsh-event-card__btn-outline"
            >
              Join on Zoom
            </a>
          )}
        </div>

        <ShareActions
          title={title}
          text={`Check out this GDP workshop: ${title}`}
          path="/workshops"
          compact
        />
      </div>
    </motion.article>
  );
};

export default WorkshopCard;
