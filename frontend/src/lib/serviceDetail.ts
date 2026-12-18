import type { CMSContent } from "../services/cmsService";
import { getLocalizedValue } from "../utils/contentHelper";
import { resolvePublicMediaUrl, extractYoutubeVideoId, optimizeCloudinaryImage } from "../utils/mediaUrl";
import { SERVICE_DATA } from "./serviceDetailData";
import type { ServiceVideoItem } from "../components/services/ServiceVideoSection";
import {
  getServiceCategory,
  getServiceTheme,
  type ServiceThemeId,
} from "./serviceThemes";

export const DEFAULT_ROUTINE_VIDEOS: ServiceVideoItem[] = [
  {
    id: "rot-1",
    ytId: "t_U6KbVqRDg",
    title: "Power Hip-Hop Routine Breakdown",
    tag: "Choreography",
    duration: "0:45",
    views: "14K views",
  },
  {
    id: "rot-2",
    ytId: "wiDo4xWDrdY",
    title: "Signature Wedding Couple Routine",
    tag: "Wedding Dance",
    duration: "0:58",
    views: "32K views",
  },
  {
    id: "rot-3",
    ytId: "OMr8rMSe_GQ",
    title: "Classical Fusion Semi-Classical Masterclass",
    tag: "Classical Fusion",
    duration: "1:02",
    views: "18K views",
  },
  {
    id: "rot-4",
    ytId: "IyyCJjf8iqM",
    title: "Bollywood Beats High-Energy Choreography",
    tag: "Bollywood",
    duration: "0:50",
    views: "28K views",
  },
  {
    id: "rot-5",
    ytId: "N_M1J_wgKcI",
    title: "Contemporary Flow & Emotional Expression",
    tag: "Contemporary",
    duration: "0:48",
    views: "15K views",
  },
];

export const DEFAULT_STUDENT_VIDEOS: ServiceVideoItem[] = [
  {
    id: "stu-1",
    ytId: "xnvhC3obxHg",
    title: "Energetic Stage Recital by Intermediate Batch",
    tag: "Stage Performance",
    duration: "0:55",
    views: "25K views",
  },
  {
    id: "stu-2",
    ytId: "t_7IgCxN3kc",
    title: "Street Jam Freestyle Student Showcase",
    tag: "Student Jam",
    duration: "0:40",
    views: "10K views",
  },
  {
    id: "stu-3",
    ytId: "ziBaK1q7L2Q",
    title: "Garima Dance Intensive Workshop Batch Showcase",
    tag: "Workshop Batch",
    duration: "1:15",
    views: "45K views",
  },
  {
    id: "stu-4",
    ytId: "5EpB_2G9aPA",
    title: "Family & Friends Wedding Performance Showcase",
    tag: "Wedding Sangeet",
    duration: "1:10",
    views: "22K views",
  },
];

export const DEFAULT_TESTIMONIAL_VIDEOS: ServiceVideoItem[] = [
  {
    id: "test-1",
    ytId: "2iM5RoR0khg",
    title: "From Absolute Beginner to Confident Dancer — Ananya's Story",
    tag: "Student Story",
    duration: "1:20",
    views: "Student Review",
  },
  {
    id: "test-2",
    ytId: "3PQOq9pMMl4",
    title: "Transforming Posture & Fitness with Daily Dance — Rahul",
    tag: "Fitness Journey",
    duration: "1:05",
    views: "Student Review",
  },
  {
    id: "test-3",
    ytId: "IIgDyLDnGK8",
    title: "Creating Our Dream Wedding Sangeet in 2 Weeks — Priya & Karan",
    tag: "Wedding Couple",
    duration: "1:15",
    views: "Couple Story",
  },
  {
    id: "test-4",
    ytId: "IC7_5UXBQvE",
    title: "Global Live Classes: World-Class Training at Home — Sneha",
    tag: "Online Batch",
    duration: "1:10",
    views: "Online Student",
  },
];

export type ServiceScheduleItem = {
  id?: string;
  day: string;
  time: string;
  className?: string;
};

const SIMPLE_LIVE_SCHEDULE: ServiceScheduleItem[] = [
  { id: "sched-1", day: "MON & FRI", time: "6 TO 7PM" },
  { id: "sched-2", day: "MON & FRI", time: "8 TO 9PM" },
  { id: "sched-3", day: "TUE & THU", time: "6 TO 7PM" },
  { id: "sched-4", day: "SAT & SUN", time: "SAT 5 TO 6PM, SUN 11AM TO 12PM" },
];

export const DEFAULT_SCHEDULES_BY_CATEGORY: Record<ServiceThemeId, ServiceScheduleItem[]> = {
  online: SIMPLE_LIVE_SCHEDULE,
  wedding: [
    { id: "sched-wed-1", day: "MON & FRI", time: "6 TO 7PM, 8 TO 9PM" },
    { id: "sched-wed-2", day: "TUE & THU", time: "7 TO 8PM" },
    { id: "sched-wed-3", day: "SAT & SUN", time: "SAT 5 TO 6PM, SUN 11AM TO 12PM" },
    { id: "sched-wed-4", day: "1-ON-1 CUSTOM SLOTS", time: "FLEXIBLE GLOBAL TIMINGS" },
  ],
  fitness: SIMPLE_LIVE_SCHEDULE,
  wellness: [
    { id: "sched-well-1", day: "MON & FRI", time: "8 TO 9AM, 6 TO 7PM" },
    { id: "sched-well-2", day: "TUE & THU", time: "6 TO 7PM" },
    { id: "sched-well-3", day: "SAT & SUN", time: "SAT 10 TO 11AM, SUN 11AM TO 12PM" },
  ],
  recorded: [
    { id: "sched-rec-1", day: "MON – SUN", time: "24/7 ON-DEMAND ACCESS" },
    { id: "sched-rec-2", day: "WED & SAT (LIVE Q&A)", time: "WED 7 TO 7:45PM, SAT 5 TO 6PM" },
  ],
  dance: SIMPLE_LIVE_SCHEDULE,
};

export type ServiceDetailData = {
  title: string;
  tagline: string;
  description?: string;
  features: string[];
  image: string;
  gallery?: string[];
  youtubeId?: string;
  heroBadge?: string;
  theme?: ServiceThemeId;
  fitnessHeroVideo?: string;
  fitnessHeroPoster?: string;
  fitnessHeroEyebrow?: string;
  fitnessHeroTitleLines?: string[];
  fitnessHeroDescription?: string;
  fitnessHeroPrimaryCta?: string;
  fitnessHeroSecondaryCta?: string;
  fitnessHeroScrollText?: string;
  stats?: { value: string; label: string }[];
  whyUs?: { title: string; description: string; iconKey: string }[];
  processTitle?: string;
  processSubtitle?: string;
  processSteps?: { num: string; title: string; description: string; image: string }[];
  faq?: { q: string; a: string }[];
  ctaLabel?: string;
  bookingTitle?: string;
  bookingDesc?: string;
  finalCtaTitle?: string;
  routineVideos?: ServiceVideoItem[];
  studentVideos?: ServiceVideoItem[];
  testimonialVideos?: ServiceVideoItem[];
  routineSectionBadge?: string;
  routineSectionTitle?: string;
  routineSectionSubtitle?: string;
  studentSectionBadge?: string;
  studentSectionTitle?: string;
  studentSectionSubtitle?: string;
  testimonialSectionBadge?: string;
  testimonialSectionTitle?: string;
  testimonialSectionSubtitle?: string;
  scheduleTitle?: string;
  scheduleSubtitle?: string;
  showSchedule?: boolean;
  classSchedule?: ServiceScheduleItem[];
  processBadge?: string;
  bookingBadge?: string;
  bookingWhatsappText?: string;
  bookingFormTitle?: string;
  bookingFormDescription?: string;
  bookingFormButton?: string;
  faqBadge?: string;
  faqTitlePrefix?: string;
  finalCtaButton?: string;
};

const DEFAULT_SERVICE_IMAGE =
  "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1200&h=700&q=85";

const WHY_ICONS = ["heart", "video", "users", "smile", "clock", "globe"];

function resolveServiceImage(cms: CMSContent): string {
  const raw = cms.images?.[0]?.url?.trim();
  if (!raw) return DEFAULT_SERVICE_IMAGE;
  if (
    raw.startsWith("http") ||
    raw.includes("cloudinary") ||
    raw.startsWith("/uploads/") ||
    raw.startsWith("/")
  ) {
    return optimizeCloudinaryImage(resolvePublicMediaUrl(raw) || raw, 1200);
  }
  return DEFAULT_SERVICE_IMAGE;
}

function shrinkStepImages(
  steps: ServiceDetailData["processSteps"],
): ServiceDetailData["processSteps"] {
  return steps?.map((step) => ({
    ...step,
    image: optimizeCloudinaryImage(step.image, 960),
  }));
}

function resolveGallery(cms: CMSContent, heroImage: string): string[] {
  const urls = (cms.images || [])
    .map((img) => optimizeCloudinaryImage(resolvePublicMediaUrl(img.url) || img.url, 960))
    .filter(Boolean);
  const unique = [...new Set(urls)];
  if (unique.length === 0) return [heroImage];
  return unique;
}

function parseFeatures(cms: CMSContent): string[] {
  if (Array.isArray(cms.content?.features)) {
    return cms.content.features.filter(Boolean);
  }
  if (typeof cms.content?.features === "string") {
    return cms.content.features
      .split(",")
      .map((f: string) => f.trim())
      .filter(Boolean);
  }
  return [];
}

function featuresToWhyUs(features: string[]) {
  return features.slice(0, 6).map((feature, i) => {
    const words = feature.split(" ");
    const title = words.slice(0, Math.min(4, words.length)).join(" ");
    return {
      title: title.endsWith("…") ? title : `${title}${words.length > 4 ? "…" : ""}`,
      description: feature,
      iconKey: WHY_ICONS[i % WHY_ICONS.length],
    };
  });
}

function buildDefaultProcessSteps(
  slug: string,
  features: string[],
  heroImage: string,
  gallery: string[] = [],
) {
  const theme = getServiceTheme(slug);
  const imagePool = [...new Set([heroImage, ...gallery, ...theme.processImages])].filter(
    Boolean,
  );
  const pickImage = (index: number) => imagePool[index % imagePool.length] || heroImage;

  const steps = features.slice(0, 4);
  const titles =
    steps.length >= 4
      ? steps
      : [
          "Discovery & Goal Setting",
          "Personalised Program Design",
          "Guided Sessions & Practice",
          "Progress & Performance",
        ];

  return titles.map((title, i) => ({
    num: String(i + 1).padStart(2, "0"),
    title: title.length > 48 ? `${title.slice(0, 45)}…` : title,
    description:
      i === 0
        ? `We understand your goals for ${slug.replace(/-/g, " ")} and map a clear learning path.`
        : i === 1
          ? "Our instructors design routines and sessions tailored to your level and schedule."
          : i === 2
            ? "Live or guided practice with corrections, feedback, and structured milestones."
            : "Celebrate progress with confidence — ready for stage, events, or daily practice.",
    image: pickImage(i),
  }));
}

function applyServiceProcessImages(
  steps: ServiceDetailData["processSteps"],
  heroImage: string,
  gallery: string[] = [],
) {
  if (!steps?.length) return steps;
  const pool = [...new Set([heroImage, ...gallery])].filter(Boolean);
  if (!pool.length) return steps;

  return steps.map((step, i) => ({
    ...step,
    image: pool[i % pool.length],
  }));
}

function isNonEmpty<T>(value: T | undefined | null): value is T {
  if (value === undefined || value === null) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

/** CMS → partial detail (admin-editable fields) */
export function cmsContentToServiceDetail(cms: CMSContent): ServiceDetailData {
  const title = getLocalizedValue(cms.title, "Service");
  const features = parseFeatures(cms);
  const image = resolveServiceImage(cms);
  const c = cms.content || {};

  return {
    title,
    tagline: c.tagline || c.exploreSubtitle || "",
    description:
      cms.description === undefined ? undefined : getLocalizedValue(cms.description, ""),
    features,
    image,
    gallery: resolveGallery(cms, image),
    youtubeId: extractYoutubeVideoId(c.youtubeId || "") || c.youtubeId,
    heroBadge: c.heroBadge,
    theme: c.theme as ServiceThemeId | undefined,
    fitnessHeroVideo: c.fitnessHeroVideo
      ? resolvePublicMediaUrl(c.fitnessHeroVideo) || c.fitnessHeroVideo
      : undefined,
    fitnessHeroPoster: c.fitnessHeroPoster
      ? resolvePublicMediaUrl(c.fitnessHeroPoster) || c.fitnessHeroPoster
      : undefined,
    fitnessHeroEyebrow: c.fitnessHeroEyebrow,
    fitnessHeroTitleLines: Array.isArray(c.fitnessHeroTitleLines)
      ? c.fitnessHeroTitleLines
      : undefined,
    fitnessHeroDescription: c.fitnessHeroDescription,
    fitnessHeroPrimaryCta: c.fitnessHeroPrimaryCta,
    fitnessHeroSecondaryCta: c.fitnessHeroSecondaryCta,
    fitnessHeroScrollText: c.fitnessHeroScrollText,
    stats: Array.isArray(c.stats) ? c.stats : undefined,
    whyUs: Array.isArray(c.whyUs) ? c.whyUs : undefined,
    processTitle: c.processTitle,
    processSubtitle: c.processSubtitle,
    processSteps: Array.isArray(c.processSteps) ? c.processSteps : undefined,
    faq: Array.isArray(c.faq) ? c.faq : undefined,
    ctaLabel: c.ctaLabel,
    bookingTitle: c.bookingTitle,
    bookingDesc: c.bookingDesc,
    routineVideos: Array.isArray(c.routineVideos) ? c.routineVideos : undefined,
    studentVideos: Array.isArray(c.studentVideos) ? c.studentVideos : undefined,
    testimonialVideos: Array.isArray(c.testimonialVideos) ? c.testimonialVideos : undefined,
    routineSectionBadge: c.routineSectionBadge,
    routineSectionTitle: c.routineSectionTitle,
    routineSectionSubtitle: c.routineSectionSubtitle,
    studentSectionBadge: c.studentSectionBadge,
    studentSectionTitle: c.studentSectionTitle,
    studentSectionSubtitle: c.studentSectionSubtitle,
    testimonialSectionBadge: c.testimonialSectionBadge,
    testimonialSectionTitle: c.testimonialSectionTitle,
    testimonialSectionSubtitle: c.testimonialSectionSubtitle,
    scheduleTitle: c.scheduleTitle,
    scheduleSubtitle: c.scheduleSubtitle,
    showSchedule: typeof c.showSchedule === "boolean" ? c.showSchedule : undefined,
    classSchedule: Array.isArray(c.classSchedule) ? c.classSchedule : undefined,
    processBadge: c.processBadge,
    bookingBadge: c.bookingBadge,
    bookingWhatsappText: c.bookingWhatsappText,
    bookingFormTitle: c.bookingFormTitle,
    bookingFormDescription: c.bookingFormDescription,
    bookingFormButton: c.bookingFormButton,
    faqBadge: c.faqBadge,
    faqTitlePrefix: c.faqTitlePrefix,
    finalCtaTitle: c.finalCtaTitle,
    finalCtaButton: c.finalCtaButton,
  };
}

/** Merge CMS overrides on top of defaults, then enrich per-service theme/content */
export function buildServiceDetail(
  slug: string,
  cmsPartial: ServiceDetailData | null,
  hardcoded?: ServiceDetailData,
): ServiceDetailData {
  const category = getServiceCategory(slug);
  const theme = getServiceTheme(slug, cmsPartial?.theme || hardcoded?.theme);

  const base: ServiceDetailData = {
    title:
      cmsPartial?.title && cmsPartial.title !== "Service"
        ? cmsPartial.title
        : hardcoded?.title || slug.replace(/-/g, " "),
    tagline: cmsPartial?.tagline || hardcoded?.tagline || theme.heroBadge,
    description:
      cmsPartial?.description ??
      hardcoded?.description ??
      `Discover expert-led ${slug.replace(/-/g, " ")} with Garima Dance Productions.`,
    features:
      (cmsPartial?.features?.length ? cmsPartial.features : hardcoded?.features) || [],
    image: cmsPartial?.image || hardcoded?.image || DEFAULT_SERVICE_IMAGE,
    gallery:
      cmsPartial?.gallery ||
      hardcoded?.gallery ||
      [cmsPartial?.image || hardcoded?.image || DEFAULT_SERVICE_IMAGE],
    youtubeId: cmsPartial?.youtubeId ?? hardcoded?.youtubeId,
    fitnessHeroVideo: cmsPartial?.fitnessHeroVideo ?? hardcoded?.fitnessHeroVideo,
    fitnessHeroPoster: cmsPartial?.fitnessHeroPoster ?? hardcoded?.fitnessHeroPoster,
    fitnessHeroEyebrow: cmsPartial?.fitnessHeroEyebrow ?? hardcoded?.fitnessHeroEyebrow,
    fitnessHeroTitleLines:
      cmsPartial?.fitnessHeroTitleLines ?? hardcoded?.fitnessHeroTitleLines,
    fitnessHeroDescription:
      cmsPartial?.fitnessHeroDescription ?? hardcoded?.fitnessHeroDescription,
    fitnessHeroPrimaryCta:
      cmsPartial?.fitnessHeroPrimaryCta ?? hardcoded?.fitnessHeroPrimaryCta,
    fitnessHeroSecondaryCta:
      cmsPartial?.fitnessHeroSecondaryCta ?? hardcoded?.fitnessHeroSecondaryCta,
    fitnessHeroScrollText:
      cmsPartial?.fitnessHeroScrollText ?? hardcoded?.fitnessHeroScrollText,
    heroBadge: cmsPartial?.heroBadge || hardcoded?.heroBadge || theme.heroBadge,
    theme: cmsPartial?.theme || hardcoded?.theme || category,
    stats: isNonEmpty(cmsPartial?.stats)
      ? cmsPartial!.stats
      : hardcoded?.stats || theme.defaultStats,
    whyUs: isNonEmpty(cmsPartial?.whyUs)
      ? cmsPartial!.whyUs
      : hardcoded?.whyUs,
    processTitle:
      cmsPartial?.processTitle || hardcoded?.processTitle || theme.processTitle,
    processSubtitle:
      cmsPartial?.processSubtitle ||
      hardcoded?.processSubtitle ||
      theme.processSubtitle,
    processSteps: shrinkStepImages(
      isNonEmpty(cmsPartial?.processSteps)
        ? cmsPartial!.processSteps
        : hardcoded?.processSteps,
    ),
    faq: isNonEmpty(cmsPartial?.faq) ? cmsPartial!.faq : hardcoded?.faq || theme.defaultFaq,
    ctaLabel: cmsPartial?.ctaLabel || hardcoded?.ctaLabel || theme.ctaLabel,
    bookingTitle:
      cmsPartial?.bookingTitle || hardcoded?.bookingTitle || theme.bookingTitle,
    bookingDesc: cmsPartial?.bookingDesc || hardcoded?.bookingDesc || theme.bookingDesc,
    finalCtaTitle:
      cmsPartial?.finalCtaTitle || hardcoded?.finalCtaTitle || theme.finalCtaTitle,
    finalCtaButton: cmsPartial?.finalCtaButton || "VIEW ALL SERVICES",
    routineVideos: isNonEmpty(cmsPartial?.routineVideos)
      ? cmsPartial!.routineVideos
      : hardcoded?.routineVideos || DEFAULT_ROUTINE_VIDEOS,
    studentVideos: isNonEmpty(cmsPartial?.studentVideos)
      ? cmsPartial!.studentVideos
      : hardcoded?.studentVideos || DEFAULT_STUDENT_VIDEOS,
    testimonialVideos: isNonEmpty(cmsPartial?.testimonialVideos)
      ? cmsPartial!.testimonialVideos
      : hardcoded?.testimonialVideos || DEFAULT_TESTIMONIAL_VIDEOS,
    routineSectionBadge: cmsPartial?.routineSectionBadge ?? hardcoded?.routineSectionBadge,
    routineSectionTitle: cmsPartial?.routineSectionTitle ?? hardcoded?.routineSectionTitle,
    routineSectionSubtitle:
      cmsPartial?.routineSectionSubtitle ?? hardcoded?.routineSectionSubtitle,
    studentSectionBadge: cmsPartial?.studentSectionBadge ?? hardcoded?.studentSectionBadge,
    studentSectionTitle: cmsPartial?.studentSectionTitle ?? hardcoded?.studentSectionTitle,
    studentSectionSubtitle:
      cmsPartial?.studentSectionSubtitle ?? hardcoded?.studentSectionSubtitle,
    testimonialSectionBadge:
      cmsPartial?.testimonialSectionBadge ?? hardcoded?.testimonialSectionBadge,
    testimonialSectionTitle:
      cmsPartial?.testimonialSectionTitle ?? hardcoded?.testimonialSectionTitle,
    testimonialSectionSubtitle:
      cmsPartial?.testimonialSectionSubtitle ?? hardcoded?.testimonialSectionSubtitle,
    scheduleTitle:
      cmsPartial?.scheduleTitle || hardcoded?.scheduleTitle || "AVAILABLE BATCH TIMINGS (IST)",
    scheduleSubtitle:
      cmsPartial?.scheduleSubtitle ?? hardcoded?.scheduleSubtitle ?? "",
    showSchedule:
      cmsPartial?.showSchedule !== undefined
        ? cmsPartial.showSchedule
        : hardcoded?.showSchedule ?? true,
    classSchedule:
      cmsPartial?.showSchedule === false
        ? []
        : Array.isArray(cmsPartial?.classSchedule)
          ? cmsPartial.classSchedule
          : hardcoded?.classSchedule || DEFAULT_SCHEDULES_BY_CATEGORY[theme.id] || DEFAULT_SCHEDULES_BY_CATEGORY.dance,
    processBadge: cmsPartial?.processBadge ?? hardcoded?.processBadge,
    bookingBadge: cmsPartial?.bookingBadge ?? hardcoded?.bookingBadge,
    bookingWhatsappText:
      cmsPartial?.bookingWhatsappText ?? hardcoded?.bookingWhatsappText,
    bookingFormTitle: cmsPartial?.bookingFormTitle ?? hardcoded?.bookingFormTitle,
    bookingFormDescription:
      cmsPartial?.bookingFormDescription ?? hardcoded?.bookingFormDescription,
    bookingFormButton: cmsPartial?.bookingFormButton ?? hardcoded?.bookingFormButton,
    faqBadge: cmsPartial?.faqBadge ?? hardcoded?.faqBadge,
    faqTitlePrefix: cmsPartial?.faqTitlePrefix ?? hardcoded?.faqTitlePrefix,
  };

  if (!base.features.length) {
    base.features = [
      "Expert instruction tailored to your level",
      "Flexible online and in-person options",
      "Supportive, professional training environment",
    ];
  }

  if (!base.whyUs?.length) {
    base.whyUs = featuresToWhyUs(base.features);
  }

  if (!base.processSteps?.length) {
    base.processSteps = buildDefaultProcessSteps(
      slug,
      base.features,
      base.image,
      base.gallery || [],
    );
  } else if (!isNonEmpty(cmsPartial?.processSteps)) {
    base.processSteps = applyServiceProcessImages(
      base.processSteps,
      base.image,
      base.gallery || [],
    );
  }

  if (!base.gallery?.length) {
    base.gallery = [base.image];
  }

  if (!base.routineVideos?.length) {
    base.routineVideos = hardcoded?.routineVideos || DEFAULT_ROUTINE_VIDEOS;
  }

  if (!base.studentVideos?.length) {
    base.studentVideos = hardcoded?.studentVideos || DEFAULT_STUDENT_VIDEOS;
  }

  if (!base.testimonialVideos?.length) {
    base.testimonialVideos = hardcoded?.testimonialVideos || DEFAULT_TESTIMONIAL_VIDEOS;
  }

  return base;
}

export function getHardcodedService(slug: string): ServiceDetailData | undefined {
  return SERVICE_DATA[slug];
}

/** Link target for a CMS / menu service item */
export function servicePageHref(item: {
  key?: string;
  href?: string;
  title?: string;
}): string {
  const href = item.href?.trim();
  if (href?.startsWith("/services/")) return href;
  if (item.key) return `/services/${item.key}`;
  return href || "/contact";
}

export function findCmsServiceBySlug(
  items: CMSContent[],
  slug: string,
): CMSContent | undefined {
  if (!slug) return undefined;
  const lower = slug.toLowerCase();
  return (
    items.find((s) => s.key === slug) ||
    items.find((s) => s.key.toLowerCase() === lower) ||
    items.find((s) => s.key.replace(/-/g, "") === lower.replace(/-/g, ""))
  );
}
