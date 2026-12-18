import React, { useEffect, useRef, useState } from 'react';
import { submitEnquiry } from '../../services/enquiryService';
import { useSiteData } from '../../contexts/SiteDataContext';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { sanitizeEnquiryField, validateEnquiryField } from '../../utils/enquiryValidation';
import {
  DIAL_CODES,
  ENQUIRY_COUNTRIES,
  enquiryCopy,
  enquirySourceForIntent,
  programLabel,
  type EnquiryIntent,
} from '../../lib/trialEnquiry';
import {
  countryMatchesQuery,
  loadGeoCountries,
  loadStatesByCountryIso,
  resolveCountryIso,
  type GeoCountry,
} from '../../lib/geoLocations';
import '../../styles/enquiry-popup.css';

type Props = {
  intent: EnquiryIntent | null;
  onClose: () => void;
};

const STATS = [
  { icon: 'star', value: '5.0', label: 'Google Rating' },
  { icon: 'users', value: '10,000+', label: 'Students' },
  { icon: 'globe', value: '15+', label: 'Countries' },
  { icon: 'ring', value: '300+', label: 'Weddings' },
] as const;

interface CourseOption {
  id: string;
  label: string;
  icon: IconName;
}

const COURSES: CourseOption[] = [
  {
    id: 'dance-classes',
    label: 'Dance Classes',
    icon: 'monitor',
  },
  {
    id: 'fitness-sessions',
    label: 'Fitness Sessions for PCOD/ PCOS / Thyroid / Post Pregnancy wellness',
    icon: 'heart',
  },
  {
    id: 'wedding-choreography',
    label: 'Wedding Choreography',
    icon: 'ring',
  },
  {
    id: 'personal-classes',
    label: 'Personal classes',
    icon: 'user',
  },
];

function matchCourseWithIntent(intent: EnquiryIntent | null): string {
  if (!intent) return '';
  const text = `${intent.program || ''} ${intent.topic || ''}`.toLowerCase();
  if (text.includes('wedding') || text.includes('sangeet')) return 'wedding-choreography';
  if (
    text.includes('pcod') ||
    text.includes('pcos') ||
    text.includes('thyroid') ||
    text.includes('pregnan') ||
    text.includes('fitness') ||
    text.includes('wellness') ||
    text.includes('combo') ||
    text.includes('zumba') ||
    text.includes('hiit')
  ) {
    return 'fitness-sessions';
  }
  if (text.includes('personal') || text.includes('private') || text.includes('custom') || text.includes('1-on-1')) {
    return 'personal-classes';
  }
  if (text.includes('dance') || text.includes('kathak') || text.includes('bollywood') || text.includes('contemporary')) {
    return 'dance-classes';
  }
  return '';
}

const COUNTRY_ISO: Record<string, string> = {
  India: 'IN',
  'United Arab Emirates': 'AE',
  'United States': 'US',
  'United Kingdom': 'GB',
  Canada: 'CA',
  Australia: 'AU',
  Singapore: 'SG',
};

type IconName = 'star' | 'users' | 'globe' | 'ring' | 'clock' | 'user' | 'pin' | 'monitor' | 'heart' | 'home' | 'child' | 'lock' | 'whatsapp' | 'spark' | 'play' | 'check';

function Icon({ name }: { name: IconName }) {
  if (name === 'whatsapp') {
    return (
      <svg className="enquiry-popup__svg enquiry-popup__svg--wa" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10.1 10.1 0 0 0 4.65 1.12h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.76 14.15c-.24.68-1.4 1.25-1.94 1.33-.5.07-1.12.1-1.81-.11-.41-.13-.95-.31-1.64-.61-2.89-1.25-4.77-4.16-4.91-4.35-.14-.19-1.17-1.55-1.17-2.96 0-1.41.74-2.1 1-2.39.26-.28.57-.35.76-.35h.55c.17 0 .41-.07.64.49.24.58.81 2 .88 2.15.07.14.12.31.02.5-.09.19-.14.31-.28.48-.14.17-.29.37-.42.5-.14.14-.28.28-.12.55.16.26.7 1.16 1.51 1.88 1.04.92 1.91 1.21 2.18 1.35.26.14.42.12.58-.07.16-.19.66-.77.84-1.03.17-.26.35-.22.58-.13.24.09 1.5.71 1.76.84.26.12.43.19.49.3.07.1.07.61-.17 1.29z" />
      </svg>
    );
  }
  return (
    <svg className="enquiry-popup__svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {name === 'star' ? <polygon points="12 3.2 14.7 8.7 20.7 9.5 16.3 13.7 17.4 19.6 12 16.8 6.6 19.6 7.7 13.7 3.3 9.5 9.3 8.7" fill="currentColor" stroke="none" /> : null}
      {name === 'users' ? <><path d="M16 20v-1.2A3.8 3.8 0 0 0 12.2 15H7.8A3.8 3.8 0 0 0 4 18.8V20" /><circle cx="10" cy="8" r="3" /><path d="M20 20v-1.2A3.5 3.5 0 0 0 17 15.4" /><path d="M16 5.1a3 3 0 0 1 0 5.8" /></> : null}
      {name === 'globe' ? <><circle cx="12" cy="12" r="8" /><path d="M4 12h16" /><path d="M12 4c2.2 2.4 3.3 5.1 3.3 8S14.2 17.6 12 20c-2.2-2.4-3.3-5.1-3.3-8S9.8 6.4 12 4z" /></> : null}
      {name === 'ring' ? <><circle cx="9" cy="13" r="4" /><circle cx="15" cy="13" r="4" /><path d="M9 7.5 10.2 5h2.2" /><path d="M15 7.5 13.8 5h-2" /></> : null}
      {name === 'clock' ? <><circle cx="12" cy="12" r="8" /><path d="M12 8v4.5L15 15" /></> : null}
      {name === 'user' ? <><circle cx="12" cy="8" r="3.2" /><path d="M5.5 19.2a6.5 6.5 0 0 1 13 0" /></> : null}
      {name === 'pin' ? <><path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z" /><circle cx="12" cy="11" r="2" /></> : null}
      {name === 'monitor' ? <><rect x="3.5" y="4.5" width="17" height="11" rx="2" /><path d="M8 19.5h8" /><path d="M12 15.5v4" /></> : null}
      {name === 'heart' ? <path d="M12 19s-6.2-3.8-8.2-7.2C2.4 9.6 3.2 6.8 5.8 6.2 7.4 5.8 9 6.5 12 9c3-2.5 4.6-3.2 6.2-2.8 2.6.6 3.4 3.4 2 5.6C18.2 15.2 12 19 12 19z" /> : null}
      {name === 'home' ? <><path d="M4 11.5 12 5l8 6.5" /><path d="M7 10.5V19h10v-8.5" /></> : null}
      {name === 'child' ? <><circle cx="12" cy="7.5" r="2.6" /><path d="M8 19.5v-2.2A3.2 3.2 0 0 1 11.2 14h1.6A3.2 3.2 0 0 1 16 17.3v2.2" /><path d="M7.5 11.5h9" /></> : null}
      {name === 'lock' ? <><rect x="6" y="11" width="12" height="8" rx="2" /><path d="M8.5 11V8.5a3.5 3.5 0 0 1 7 0V11" /></> : null}
      {name === 'spark' ? <path d="M12 3.5 13.4 9 19 10.5 13.4 12 12 17.5 10.6 12 5 10.5 10.6 9z" /> : null}
      {name === 'play' ? <polygon points="9 7 17 12 9 17" fill="currentColor" stroke="none" /> : null}
      {name === 'check' ? <path d="M5 12.5 9.2 17 19 7" /> : null}
    </svg>
  );
}

const INLINE_FLAG_ISOS = new Set(['IN', 'AE', 'US', 'GB', 'CA', 'AU', 'SG']);

function isoToFlagEmoji(iso: string): string {
  const clean = iso.toUpperCase().slice(0, 2);
  if (clean.length !== 2) return '🌐';
  return String.fromCodePoint(...clean.split('').map((c) => 127397 + c.charCodeAt(0)));
}

function Flag({ iso }: { iso: string }) {
  if (!INLINE_FLAG_ISOS.has(iso)) {
    return (
      <span className="enquiry-popup__flag" aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', lineHeight: 1 }}>
        {isoToFlagEmoji(iso)}
      </span>
    );
  }
  return (
    <svg className="enquiry-popup__flag" viewBox="0 0 18 12" aria-hidden="true">
      {iso === 'IN' ? <><rect width="18" height="4" fill="#FF9933" /><rect y="4" width="18" height="4" fill="#fff" /><rect y="8" width="18" height="4" fill="#138808" /><circle cx="9" cy="6" r="1.15" fill="none" stroke="#000080" strokeWidth="0.45" /></> : null}
      {iso === 'AE' ? <><rect width="5" height="12" fill="#FF0000" /><rect x="5" width="13" height="4" fill="#00732F" /><rect x="5" y="4" width="13" height="4" fill="#fff" /><rect x="5" y="8" width="13" height="4" fill="#000" /></> : null}
      {iso === 'US' ? <><rect width="18" height="12" fill="#BF0A30" /><rect y="1.7" width="18" height="1.1" fill="#fff" /><rect y="4" width="18" height="1.1" fill="#fff" /><rect y="6.3" width="18" height="1.1" fill="#fff" /><rect y="8.6" width="18" height="1.1" fill="#fff" /><rect width="8" height="6.4" fill="#002868" /></> : null}
      {iso === 'GB' ? <><rect width="18" height="12" fill="#012169" /><path d="M0 0 18 12M18 0 0 12" stroke="#fff" strokeWidth="2.4" /><path d="M0 0 18 12M18 0 0 12" stroke="#C8102E" strokeWidth="1.1" /><path d="M9 0v12M0 6h18" stroke="#fff" strokeWidth="3.6" /><path d="M9 0v12M0 6h18" stroke="#C8102E" strokeWidth="1.8" /></> : null}
      {iso === 'CA' ? <><rect width="18" height="12" fill="#fff" /><rect width="4.5" height="12" fill="#FF0000" /><rect x="13.5" width="4.5" height="12" fill="#FF0000" /><path d="M9 2.4 9.7 4.4 11.8 4.2 10.2 5.5 11 7.4 9 6.3 7 7.4 7.8 5.5 6.2 4.2 8.3 4.4z" fill="#FF0000" /></> : null}
      {iso === 'AU' ? <><rect width="18" height="12" fill="#012169" /><rect width="9" height="6" fill="#012169" /><path d="M0 0 9 6M9 0 0 6" stroke="#fff" strokeWidth="1.3" /><path d="M0 0 9 6M9 0 0 6" stroke="#C8102E" strokeWidth="0.6" /><path d="M4.5 0v6M0 3h9" stroke="#fff" strokeWidth="2" /><path d="M4.5 0v6M0 3h9" stroke="#C8102E" strokeWidth="1" /><circle cx="13.2" cy="8.2" r="0.7" fill="#fff" /></> : null}
      {iso === 'SG' ? <><rect width="18" height="6" fill="#EF3340" /><rect y="6" width="18" height="6" fill="#fff" /><circle cx="5.2" cy="3.1" r="1.5" fill="#fff" /><circle cx="5.8" cy="3.1" r="1.2" fill="#EF3340" /></> : null}
    </svg>
  );
}

function getMaxPhoneLength(dial: string): number {
  if (dial === '+91' || dial === '+1') return 10;
  if (dial === '+971' || dial === '+61') return 9;
  if (dial === '+65') return 8;
  if (dial === '+44') return 11;
  return 15;
}

function getPhonePlaceholder(dial: string): string {
  if (dial === '+91') return '10-digit mobile number';
  if (dial === '+1') return '10-digit number';
  if (dial === '+971') return '9-digit number';
  if (dial === '+65') return '8-digit number';
  return 'WhatsApp number';
}

function validatePhoneNumber(dial: string, rawPhone: string): string | undefined {
  const phone = rawPhone.trim().replace(/\D/g, '');
  if (!phone) return 'Please enter your WhatsApp number.';

  if (/^(\d)\1{5,}$/.test(phone)) {
    return 'Please enter a valid phone number.';
  }

  if (dial === '+91') {
    if (phone.length < 10) {
      return `Indian mobile number must be 10 digits (${10 - phone.length} digits left).`;
    }
    if (phone.length > 10) {
      return 'Indian mobile numbers must be 10 digits.';
    }
    if (!/^[6-9]/.test(phone)) {
      return 'Indian mobile numbers must start with 6, 7, 8, or 9.';
    }
    return undefined;
  }

  if (dial === '+1') {
    if (phone.length !== 10) {
      return 'US/Canada numbers must be 10 digits.';
    }
    return undefined;
  }

  if (dial === '+971') {
    if (phone.length !== 9) {
      return 'UAE numbers must be 9 digits (e.g. 501234567).';
    }
    return undefined;
  }

  if (dial === '+44') {
    if (phone.length < 10 || phone.length > 11) {
      return 'UK numbers must be 10 or 11 digits.';
    }
    return undefined;
  }

  if (dial === '+61') {
    if (phone.length !== 9) {
      return 'Australia numbers must be 9 digits.';
    }
    return undefined;
  }

  if (dial === '+65') {
    if (phone.length !== 8) {
      return 'Singapore numbers must be 8 digits.';
    }
    return undefined;
  }

  if (phone.length < 7 || phone.length > 15) {
    return 'Please enter a valid phone number (7-15 digits).';
  }

  return undefined;
}

const EnquiryPopup: React.FC<Props> = ({ intent, onClose }) => {
  const { appSettings, cmsSettings } = useSiteData();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dial, setDial] = useState('+91');
  const [dialSearch, setDialSearch] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [level, setLevel] = useState('');
  const [program, setProgram] = useState('');
  const [courseMode, setCourseMode] = useState<'Online' | 'Offline' | null>(null);
  const [pendingCourse, setPendingCourse] = useState<CourseOption | null>(null);
  const [country, setCountry] = useState('');
  const [countryIso, setCountryIso] = useState('');
  const [countryFilterActive, setCountryFilterActive] = useState(false);
  const [geoCountries, setGeoCountries] = useState<GeoCountry[]>(() =>
    ENQUIRY_COUNTRIES.filter((item) => item !== 'Other').map((item) => ({
      name: item,
      isoCode: COUNTRY_ISO[item] || '',
    })),
  );
  const [countryStates, setCountryStates] = useState<string[]>([]);
  const [city, setCity] = useState('');
  const [stateFilterActive, setStateFilterActive] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [openMenu, setOpenMenu] = useState<'dial' | 'country' | 'state' | null>(null);
  const openMenuRef = useRef(openMenu);
  openMenuRef.current = openMenu;

  useEffect(() => {
    if (!intent) return;
    setName('');
    setEmail('');
    setDial('+91');
    setPhone('');
    setAge('');
    setLevel('');
    setCountry('');
    setCountryIso('');
    setCountryFilterActive(false);
    setCountryStates([]);
    setCity('');
    setStateFilterActive(false);
    setErrors({});
    setSending(false);
    setDone(false);
    setOpenMenu(null);
    setPendingCourse(null);

    const matched = intent.purpose === 'workshop' ? '' : matchCourseWithIntent(intent);
    if (matched) {
      setProgram(matched);
      const text = `${intent.program || ''} ${intent.topic || ''}`.toLowerCase();
      if (text.includes('offline') || text.includes('studio')) {
        setCourseMode('Offline');
      } else if (text.includes('online') || text.includes('zoom')) {
        setCourseMode('Online');
      } else {
        setCourseMode(null);
      }
    } else {
      setProgram('');
      setCourseMode(null);
    }

    let active = true;
    loadGeoCountries()
      .then((list) => {
        if (active && list.length > 0) setGeoCountries(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [intent]);

  useEffect(() => {
    if (!countryIso) {
      setCountryStates([]);
      return;
    }
    let active = true;
    loadStatesByCountryIso(countryIso)
      .then((states) => {
        if (active) setCountryStates(states);
      })
      .catch(() => {
        if (active) setCountryStates([]);
      });
    return () => {
      active = false;
    };
  }, [countryIso]);

  useEffect(() => {
    if (!intent) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (pendingCourse) {
        setPendingCourse(null);
        return;
      }
      if (openMenuRef.current) {
        setOpenMenu(null);
        return;
      }
      onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [intent, onClose, pendingCourse]);

  useEffect(() => {
    if (!openMenu) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('.enquiry-popup__menu, .enquiry-popup__picker, .enquiry-popup__combo')) return;
      setOpenMenu(null);
    };
    const onScroll = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('.enquiry-popup__menu')) return;
      setOpenMenu(null);
    };

    document.addEventListener('pointerdown', onPointer);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [openMenu]);

  if (!intent) return null;

  const isWorkshop = intent.purpose === 'workshop';
  const popupCms = cmsSettings?.enquiryPopup;

  const coursesList: CourseOption[] =
    popupCms?.courses && popupCms.courses.length > 0
      ? (popupCms.courses.map((c) => ({
          id: c.id || c.label.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          label: c.label,
          icon: ((c.icon as IconName) || 'monitor') as IconName,
        })) as CourseOption[])
      : COURSES;

  const statsList =
    popupCms?.stats && popupCms.stats.length > 0
      ? popupCms.stats.map((s) => ({
          icon: ((s.icon as IconName) || 'star') as IconName,
          value: s.value,
          label: s.label,
        }))
      : STATS;

  const copy = enquiryCopy(intent);

  const eyebrowText = isWorkshop ? 'Workshop registration' : popupCms?.eyebrow || copy.eyebrow;
  const titleLines: [string, string, string] =
    !isWorkshop && popupCms?.titleLines && popupCms.titleLines.length === 3
      ? [popupCms.titleLines[0], popupCms.titleLines[1], popupCms.titleLines[2]]
      : copy.lines;
  const blurbText = isWorkshop
    ? copy.blurb
    : popupCms?.blurb ?? copy.blurb;
  const welcomeTitle = isWorkshop ? 'Workshop:' : popupCms?.welcomeTitle || 'Welcome to';
  const welcomeHighlight = isWorkshop
    ? intent.topic || 'Dance workshop'
    : popupCms?.welcomeHighlight || 'Garima Dance Productions';
  const submitButtonText = isWorkshop
    ? copy.button
    : popupCms?.buttonText || copy.button;
  const spamNoticeText = popupCms?.spamNotice || 'Dont worry we will not spam you';
  const whatsappButtonText = popupCms?.whatsappButtonText || 'Chat instantly on WhatsApp';
  const successTitleText = isWorkshop
    ? copy.successTitle
    : popupCms?.successTitle || copy.successTitle;
  const successMessageText = isWorkshop
    ? copy.successText
    : popupCms?.successText || copy.successText;

  const selectedCourse = coursesList.find((item) => item.id === program);

  const whatsappHref = buildWhatsAppUrl(
    appSettings?.whatsappNumber || cmsSettings?.whatsappNumber || '917838416907',
    selectedCourse
      ? `Hello! I'd like to enquire about ${selectedCourse.label}${courseMode ? ` (${courseMode} mode)` : ''}.`
      : `Hello! I'd like to know more about ${copy.subject}.`,
  );

  const cleanCountryInput = country.trim();
  const filteredCountries =
    countryFilterActive && cleanCountryInput
      ? geoCountries.filter((item) => countryMatchesQuery(item, cleanCountryInput))
      : geoCountries;
  const hasExactCountryMatch = geoCountries.some(
    (item) => item.name.toLowerCase() === cleanCountryInput.toLowerCase(),
  );

  const cleanStateInput = city.trim();
  const filteredStates =
    stateFilterActive && cleanStateInput
      ? (() => {
          const q = cleanStateInput.toLowerCase();
          const starts = countryStates.filter((s) => s.toLowerCase().startsWith(q));
          const contains = countryStates.filter(
            (s) => !s.toLowerCase().startsWith(q) && s.toLowerCase().includes(q),
          );
          return [...starts, ...contains];
        })()
      : countryStates;
  const hasExactStateMatch = countryStates.some(
    (s) => s.toLowerCase() === cleanStateInput.toLowerCase(),
  );

  const selectCountry = (countryName: string, explicitIso?: string) => {
    const resolvedIso = explicitIso || resolveCountryIso(countryName, geoCountries);
    if (countryName.trim().toLowerCase() !== country.trim().toLowerCase()) {
      setCity('');
      setStateFilterActive(false);
    }
    setCountry(countryName);
    setCountryIso(resolvedIso);
    setCountryFilterActive(false);
    setOpenMenu(null);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.country;
      return next;
    });
  };

  const selectState = (stateName: string) => {
    setCity(stateName);
    setStateFilterActive(false);
    setOpenMenu(null);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.city;
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    const cleanName = name.trim();
    if (cleanName.length < 2) next.name = 'Enter your full name.';
    const cleanEmail = email.trim();
    if (isWorkshop) {
      const emailError = validateEnquiryField('email', cleanEmail);
      if (emailError) next.email = emailError;
    }
    const phoneMessage = validatePhoneNumber(dial, phone);
    if (phoneMessage) next.phone = phoneMessage;
    const cleanAge = age.trim();
    if (isWorkshop) {
      const ageValue = Number(cleanAge);
      if (!cleanAge || !Number.isInteger(ageValue) || ageValue < 1 || ageValue > 120) {
        next.age = 'Enter a valid age (1–120).';
      }
      if (!level) next.level = 'Select your dance level.';
    } else {
      if (!program || !selectedCourse) {
        next.program = 'Pick a course.';
      } else if (!courseMode) {
        next.program = 'Please choose Online or Offline mode.';
      }
    }
    const cleanCountry = country.trim();
    if (!cleanCountry) {
      next.country = 'Select or enter your country.';
    } else if (cleanCountry.length < 2) {
      next.country = 'Country name must be at least 2 characters.';
    }
    const cleanCity = city.trim();
    if (!cleanCity) {
      next.city = 'Select or enter your state.';
    } else if (cleanCity.length < 2) {
      next.city = 'State or city must be at least 2 characters.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const chosen = isWorkshop
      ? intent.topic || 'Dance workshop'
      : selectedCourse
        ? `${selectedCourse.label}${courseMode ? ` (${courseMode})` : ''}`
        : programLabel(program);
    const message = isWorkshop
      ? `Workshop: ${chosen}.`
      : [
          `${copy.purposeLabel}${intent.topic ? `: ${intent.topic}` : ''}.`,
          chosen ? `Course: ${chosen}.` : '',
          courseMode ? `Mode: ${courseMode}.` : '',
        ].filter(Boolean).join(' ');

    setSending(true);
    try {
      await submitEnquiry({
        name: cleanName,
        email: isWorkshop ? cleanEmail : '',
        phone,
        message,
        subject: `${copy.purposeLabel} · ${chosen || intent.topic || 'General'}`,
        whatsappConsent: true,
        source: enquirySourceForIntent(
          intent,
          [selectedCourse?.label, chosen].filter(Boolean).join(' '),
        ),
        workshopId: isWorkshop ? intent.workshopId : undefined,
        classMode: isWorkshop
          ? undefined
          : courseMode === 'Online'
            ? 'online'
            : courseMode === 'Offline'
              ? 'offline'
              : undefined,
        age: isWorkshop ? Number(cleanAge) : undefined,
        level: isWorkshop ? level : undefined,
        country: cleanCountry,
        state: cleanCity,
      });
      setDone(true);
    } catch (error) {
      const messageText = error instanceof Error ? error.message : 'Could not send. Please try WhatsApp.';
      setErrors({ form: messageText });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="enquiry-popup" role="presentation" onClick={onClose}>
      <div
        className={`enquiry-popup__dialog${done ? ' is-done' : ''}${isWorkshop ? ' is-workshop' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={
          done
            ? 'enquiry-popup-done-title'
            : isWorkshop
              ? 'enquiry-popup-workshop-title'
              : 'enquiry-popup-title'
        }
        onClick={(event) => event.stopPropagation()}
        onScroll={(event) => {
          const target = event.target as HTMLElement | null;
          if (!target?.closest('.enquiry-popup__menu') && openMenu) {
            setOpenMenu(null);
          }
        }}
      >
        <button type="button" className="enquiry-popup__close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        {!done && !isWorkshop && (
          <aside className="enquiry-popup__aside">
            <p className="enquiry-popup__eyebrow">{eyebrowText}</p>
            <h2 id="enquiry-popup-title">
              {titleLines[0]}
              <br />
              {titleLines[1]}
              <br />
              <span>{titleLines[2]}</span>
            </h2>
            {blurbText ? <p className="enquiry-popup__blurb">{blurbText}</p> : null}
            <ul className="enquiry-popup__stats">
              {statsList.map((stat) => (
                <li key={stat.label}>
                  <span className={`enquiry-popup__stat-icon enquiry-popup__stat-icon--${stat.icon}`}><Icon name={stat.icon} /></span>
                  <span>
                    <strong>{stat.value}</strong>
                    <em>{stat.label}</em>
                  </span>
                </li>
              ))}
              <li className="enquiry-popup__stat-wide">
                <span className="enquiry-popup__stat-icon enquiry-popup__stat-icon--clock"><Icon name="clock" /></span>
                <span>
                  <strong>Average Response Time</strong>
                  <em className="is-green">Quick Response</em>
                </span>
              </li>
            </ul>
          </aside>
        )}

        <div className="enquiry-popup__form-wrap">
          {done ? (
            <div className="enquiry-popup__done">
              <h3 id="enquiry-popup-done-title">{successTitleText}</h3>
              <p>{successMessageText}</p>
              <button type="button" className="enquiry-popup__submit" onClick={onClose}>
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <p className="enquiry-popup__welcome">
                <span className="enquiry-popup__spark-icon"><Icon name="spark" /></span>
                <span id={isWorkshop ? 'enquiry-popup-workshop-title' : undefined}>
                  {welcomeTitle}
                  <strong>{welcomeHighlight}</strong>
                </span>
              </p>
              {isWorkshop ? (
                <p className="enquiry-popup__hint">{copy.blurb}</p>
              ) : copy.hint ? (
                <p className="enquiry-popup__hint">{copy.hint}</p>
              ) : null}

              <label className="enquiry-popup__field">
                <span>What's your name?</span>
                <span className={`enquiry-popup__control${errors.name ? ' is-invalid' : ''}`}>
                  <span className="enquiry-popup__glyph enquiry-popup__glyph--user"><Icon name="user" /></span>
                  <input
                    value={name}
                    onChange={(event) => {
                      const val = sanitizeEnquiryField('name', event.target.value);
                      setName(val);
                      if (errors.name && val.trim().length >= 2) {
                        setErrors((prev) => {
                          const updated = { ...prev };
                          delete updated.name;
                          return updated;
                        });
                      }
                    }}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    maxLength={60}
                  />
                </span>
                {errors.name ? <em>{errors.name}</em> : null}
              </label>

              {isWorkshop ? (
                <label className="enquiry-popup__field">
                  <span>Email address</span>
                  <span className={`enquiry-popup__control${errors.email ? ' is-invalid' : ''}`}>
                    <input
                      type="email"
                      value={email}
                      onChange={(event) => {
                        const value = sanitizeEnquiryField('email', event.target.value);
                        setEmail(value);
                        if (errors.email && !validateEnquiryField('email', value)) {
                          setErrors((prev) => {
                            const updated = { ...prev };
                            delete updated.email;
                            return updated;
                          });
                        }
                      }}
                      placeholder="Enter your email address"
                      autoComplete="email"
                      maxLength={100}
                    />
                  </span>
                  {errors.email ? <em>{errors.email}</em> : null}
                </label>
              ) : null}

              {isWorkshop ? (
                <div className="enquiry-popup__workshop-fields">
                  <label className="enquiry-popup__field">
                    <span>Age</span>
                    <span className={`enquiry-popup__control${errors.age ? ' is-invalid' : ''}`}>
                      <input
                        type="number"
                        value={age}
                        onChange={(event) => {
                          const value = event.target.value.slice(0, 3);
                          setAge(value);
                          if (errors.age && Number(value) >= 1 && Number(value) <= 120) {
                            setErrors((prev) => {
                              const updated = { ...prev };
                              delete updated.age;
                              return updated;
                            });
                          }
                        }}
                        min={1}
                        max={120}
                        inputMode="numeric"
                        placeholder="Your age"
                      />
                    </span>
                    {errors.age ? <em>{errors.age}</em> : null}
                  </label>

                  <label className="enquiry-popup__field">
                    <span>Dance level</span>
                    <span className={`enquiry-popup__control${errors.level ? ' is-invalid' : ''}`}>
                      <select
                        value={level}
                        onChange={(event) => {
                          setLevel(event.target.value);
                          if (errors.level && event.target.value) {
                            setErrors((prev) => {
                              const updated = { ...prev };
                              delete updated.level;
                              return updated;
                            });
                          }
                        }}
                      >
                        <option value="">Select your level</option>
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </span>
                    {errors.level ? <em>{errors.level}</em> : null}
                  </label>
                </div>
              ) : null}

              <div className="enquiry-popup__field">
                <span>{isWorkshop ? 'Mobile number' : 'WhatsApp Number'}</span>
                <span className={`enquiry-popup__phone${errors.phone ? ' is-invalid' : ''}`}>
                  <button
                    type="button"
                    className="enquiry-popup__picker"
                    aria-label="Country code"
                    aria-expanded={openMenu === 'dial'}
                    onClick={(event) => {
                      event.stopPropagation();
                      setOpenMenu((current) => (current === 'dial' ? null : 'dial'));
                    }}
                  >
                    <span className="enquiry-popup__dial">
                      <Flag iso={DIAL_CODES.find((item) => item.code === dial)?.iso || 'IN'} />
                      {dial}
                    </span>
                    <span className="enquiry-popup__chevron" aria-hidden="true" />
                  </button>
                  {openMenu === 'dial' ? (
                    <ul className="enquiry-popup__menu enquiry-popup__menu--dial" role="listbox">
                      <li style={{ padding: '6px 8px', position: 'sticky', top: 0, background: '#111420', zIndex: 2 }} onClick={(e) => e.stopPropagation()}>
                        <input
                          type="text"
                          value={dialSearch}
                          onChange={(e) => setDialSearch(e.target.value)}
                          placeholder="Search country or +code..."
                          autoFocus
                          style={{
                            width: '100%',
                            padding: '7px 10px',
                            borderRadius: '8px',
                            border: '1px solid rgba(255,255,255,0.16)',
                            background: 'rgba(255,255,255,0.06)',
                            color: '#fff',
                            fontSize: '13px',
                            outline: 'none',
                          }}
                        />
                      </li>
                      {DIAL_CODES.filter((item) => {
                        const q = dialSearch.trim().toLowerCase();
                        if (!q) return true;
                        const dialValue = (item as { dial?: string }).dial || item.code;
                        return (
                          item.label.toLowerCase().includes(q) ||
                          (item.country || '').toLowerCase().includes(q) ||
                          dialValue.toLowerCase().includes(q)
                        );
                      }).map((item) => {
                        const dialValue = (item as { dial?: string }).dial || item.code;
                        return (
                        <li key={item.code}>
                          <button
                            type="button"
                            className={dial === dialValue && country === item.country ? 'is-on' : ''}
                            onClick={(event) => {
                              event.stopPropagation();
                              setDial(dialValue);
                              if (item.country && item.country !== country) {
                                setCountry(item.country);
                                setCity('');
                                setErrors((prev) => {
                                  if (!prev.country) return prev;
                                  const updated = { ...prev };
                                  delete updated.country;
                                  return updated;
                                });
                              }
                              setOpenMenu(null);
                              const maxLen = getMaxPhoneLength(dialValue);
                              const trimmedPhone = phone.slice(0, maxLen);
                              if (trimmedPhone !== phone) {
                                setPhone(trimmedPhone);
                              }
                              if (errors.phone && trimmedPhone) {
                                const err = validatePhoneNumber(dialValue, trimmedPhone);
                                setErrors((prev) => {
                                  const updated = { ...prev };
                                  if (err) updated.phone = err;
                                  else delete updated.phone;
                                  return updated;
                                });
                              }
                            }}
                          >
                            <Flag iso={item.iso} />
                            {item.label} {dialValue}
                          </button>
                        </li>
                        );
                      })}
                    </ul>
                  ) : null}
                  <input
                    type="tel"
                    value={phone}
                    onChange={(event) => {
                      const clean = event.target.value.replace(/\D/g, '').slice(0, getMaxPhoneLength(dial));
                      setPhone(clean);
                      if (errors.phone) {
                        const err = validatePhoneNumber(dial, clean);
                        setErrors((prev) => {
                          const updated = { ...prev };
                          if (err) updated.phone = err;
                          else delete updated.phone;
                          return updated;
                        });
                      }
                    }}
                    onBlur={() => {
                      if (phone) {
                        const err = validatePhoneNumber(dial, phone);
                        setErrors((prev) => {
                          const updated = { ...prev };
                          if (err) updated.phone = err;
                          else delete updated.phone;
                          return updated;
                        });
                      }
                    }}
                    placeholder={getPhonePlaceholder(dial)}
                    maxLength={getMaxPhoneLength(dial)}
                    inputMode="numeric"
                    autoComplete="tel"
                  />
                </span>
                {errors.phone ? <em>{errors.phone}</em> : null}
              </div>

              {!isWorkshop ? <fieldset className="enquiry-popup__programs">
                <legend>Which course are you interested in?</legend>
                <div className="enquiry-popup__courses-grid">
                  {coursesList.map((item) => {
                    const isSelected = program === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`enquiry-popup__program-btn enquiry-popup__program-btn--${item.icon}${isSelected ? ' is-on' : ''}`}
                        aria-pressed={isSelected}
                        onClick={() => setPendingCourse(item)}
                      >
                        <span className={`enquiry-popup__program-icon enquiry-popup__program-icon--${item.icon}`}>
                          <Icon name={item.icon} />
                        </span>
                        <span className="enquiry-popup__course-details">
                          <span className="enquiry-popup__course-title">{item.label}</span>
                          {isSelected && courseMode ? (
                            <span className={`enquiry-popup__course-mode-badge enquiry-popup__course-mode-badge--${courseMode.toLowerCase()}`}>
                              {courseMode === 'Online' ? '💻 Online' : '📍 Offline (Studio)'}
                            </span>
                          ) : null}
                        </span>
                        {isSelected ? (
                          <span className="enquiry-popup__program-check">
                            <Icon name="check" />
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                {errors.program ? <em>{errors.program}</em> : null}
              </fieldset> : null}

              <div className="enquiry-popup__field">
                <span>Country</span>
                <span className={`enquiry-popup__control enquiry-popup__combo${errors.country ? ' is-invalid' : ''}`}>
                  <span className="enquiry-popup__glyph enquiry-popup__glyph--globe"><Icon name="globe" /></span>
                  <input
                    type="text"
                    value={country}
                    role="combobox"
                    aria-expanded={openMenu === 'country'}
                    aria-autocomplete="list"
                    placeholder="Select or type your country"
                    maxLength={60}
                    autoComplete="country-name"
                    onFocus={() => {
                      setCountryFilterActive(false);
                      setOpenMenu('country');
                    }}
                    onClick={(event) => {
                      event.stopPropagation();
                      setCountryFilterActive(false);
                      setOpenMenu('country');
                    }}
                    onChange={(event) => {
                      const val = event.target.value.slice(0, 60);
                      const matchedIso = resolveCountryIso(val, geoCountries);
                      if (matchedIso !== countryIso) {
                        setCity('');
                        setStateFilterActive(false);
                      }
                      setCountry(val);
                      setCountryIso(matchedIso);
                      setCountryFilterActive(true);
                      setOpenMenu('country');
                      if (errors.country && val.trim().length >= 2) {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.country;
                          return next;
                        });
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="enquiry-popup__combo-toggle"
                    aria-label="Toggle country list"
                    onClick={(event) => {
                      event.stopPropagation();
                      setCountryFilterActive(false);
                      setOpenMenu((current) => (current === 'country' ? null : 'country'));
                    }}
                  >
                    <span className="enquiry-popup__chevron" aria-hidden="true" />
                  </button>
                  {openMenu === 'country' ? (
                    <ul className="enquiry-popup__menu" role="listbox">
                      {cleanCountryInput && !hasExactCountryMatch ? (
                        <li>
                          <button
                            type="button"
                            className="enquiry-popup__menu-custom"
                            onClick={(event) => {
                              event.stopPropagation();
                              selectCountry(cleanCountryInput);
                            }}
                          >
                            + Select &ldquo;{cleanCountryInput}&rdquo;
                          </button>
                        </li>
                      ) : null}
                      {filteredCountries.map((item) => (
                        <li key={`${item.isoCode}-${item.name}`}>
                          <button
                            type="button"
                            className={country.toLowerCase() === item.name.toLowerCase() ? 'is-on' : ''}
                            onClick={(event) => {
                              event.stopPropagation();
                              selectCountry(item.name, item.isoCode);
                            }}
                          >
                            {COUNTRY_ISO[item.name] ? <Flag iso={COUNTRY_ISO[item.name]} /> : null}
                            {item.name}
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </span>
                {errors.country ? <em>{errors.country}</em> : null}
              </div>

              <div className="enquiry-popup__field">
                <span>State</span>
                <span className={`enquiry-popup__control enquiry-popup__combo${errors.city ? ' is-invalid' : ''}`}>
                  <span className="enquiry-popup__glyph enquiry-popup__glyph--pin"><Icon name="pin" /></span>
                  <input
                    type="text"
                    value={city}
                    role="combobox"
                    aria-expanded={openMenu === 'state'}
                    aria-autocomplete="list"
                    onFocus={() => {
                      setStateFilterActive(false);
                      setOpenMenu('state');
                    }}
                    onClick={(event) => {
                      event.stopPropagation();
                      setStateFilterActive(false);
                      setOpenMenu('state');
                    }}
                    onChange={(event) => {
                      const val = event.target.value.slice(0, 60);
                      setCity(val);
                      setStateFilterActive(true);
                      setOpenMenu('state');
                      if (errors.city && val.trim().length >= 2) {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.city;
                          return next;
                        });
                      }
                    }}
                    placeholder={
                      countryStates.length > 0
                        ? `Select or type state in ${country || 'your country'}`
                        : 'Enter or type your state / city'
                    }
                    autoComplete="address-level1"
                    maxLength={60}
                  />
                  <button
                    type="button"
                    className="enquiry-popup__combo-toggle"
                    aria-label="Toggle state list"
                    onClick={(event) => {
                      event.stopPropagation();
                      setStateFilterActive(false);
                      setOpenMenu((current) => (current === 'state' ? null : 'state'));
                    }}
                  >
                    <span className="enquiry-popup__chevron" aria-hidden="true" />
                  </button>
                  {openMenu === 'state' ? (
                    <ul className="enquiry-popup__menu" role="listbox">
                      {cleanStateInput && !hasExactStateMatch ? (
                        <li>
                          <button
                            type="button"
                            className="enquiry-popup__menu-custom"
                            onClick={(event) => {
                              event.stopPropagation();
                              selectState(cleanStateInput);
                            }}
                          >
                            + Select &ldquo;{cleanStateInput}&rdquo;
                          </button>
                        </li>
                      ) : null}
                      {filteredStates.map((stateName) => (
                        <li key={stateName}>
                          <button
                            type="button"
                            className={city.toLowerCase() === stateName.toLowerCase() ? 'is-on' : ''}
                            onClick={(event) => {
                              event.stopPropagation();
                              selectState(stateName);
                            }}
                          >
                            {stateName}
                          </button>
                        </li>
                      ))}
                      {filteredStates.length === 0 && !cleanStateInput ? (
                        <li className="enquiry-popup__menu-empty">
                          {country
                            ? 'No preset states listed — type your state or city above to select it.'
                            : 'Select a country first, or type your state / city above.'}
                        </li>
                      ) : null}
                    </ul>
                  ) : null}
                </span>
                {errors.city ? <em>{errors.city}</em> : null}
              </div>

              {errors.form ? <p className="enquiry-popup__form-error">{errors.form}</p> : null}

              <button type="submit" className="enquiry-popup__submit" disabled={sending}>
                {sending ? 'Sending…' : submitButtonText} <span aria-hidden="true">→</span>
              </button>
              <p className="enquiry-popup__secure">
                <span className="enquiry-popup__lock-icon"><Icon name="lock" /></span> {spamNoticeText}
              </p>
              <div className="enquiry-popup__divider">
                <span>OR</span>
              </div>
              <a href={whatsappHref} target="_blank" rel="noreferrer" className="enquiry-popup__wa-btn">
                <span className="enquiry-popup__wa-icon"><Icon name="whatsapp" /></span>
                <span>{whatsappButtonText}</span>
              </a>
            </form>
          )}
        </div>
      </div>

      {pendingCourse ? (
        <div className="enquiry-popup__mode-backdrop" role="presentation" onClick={() => setPendingCourse(null)}>
          <div
            className="enquiry-popup__mode-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Select Learning Mode"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="enquiry-popup__mode-close"
              onClick={() => setPendingCourse(null)}
              aria-label="Close mode selection"
            >
              ✕
            </button>

            <div className="enquiry-popup__mode-header">
              <span className={`enquiry-popup__program-icon enquiry-popup__program-icon--${pendingCourse.icon}`}>
                <Icon name={pendingCourse.icon} />
              </span>
              <div>
                <h4>{pendingCourse.label}</h4>
                <p>How would you like to attend this course?</p>
              </div>
            </div>

            <div className="enquiry-popup__mode-options">
              <button
                type="button"
                className={`enquiry-popup__mode-card enquiry-popup__mode-card--online ${program === pendingCourse.id && courseMode === 'Online' ? 'is-selected' : ''}`}
                onClick={() => {
                  setProgram(pendingCourse.id);
                  setCourseMode('Online');
                  setPendingCourse(null);
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.program;
                    return next;
                  });
                }}
              >
                <div className="enquiry-popup__mode-icon-wrap">
                  <Icon name="monitor" />
                </div>
                <div className="enquiry-popup__mode-info">
                  <strong>Online Class</strong>
                  <span>Live interactive classes from anywhere in the world</span>
                </div>
                <span className="enquiry-popup__mode-select-pill">Online →</span>
              </button>

              <button
                type="button"
                className={`enquiry-popup__mode-card enquiry-popup__mode-card--offline ${program === pendingCourse.id && courseMode === 'Offline' ? 'is-selected' : ''}`}
                onClick={() => {
                  setProgram(pendingCourse.id);
                  setCourseMode('Offline');
                  setPendingCourse(null);
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.program;
                    return next;
                  });
                }}
              >
                <div className="enquiry-popup__mode-icon-wrap">
                  <Icon name="pin" />
                </div>
                <div className="enquiry-popup__mode-info">
                  <strong>Offline (Studio)</strong>
                  <span>In-person sessions at GDP dance studio</span>
                </div>
                <span className="enquiry-popup__mode-select-pill">Offline →</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default EnquiryPopup;
