export interface ServiceVideoItem {
  id: string;
  ytId: string;
  title: string;
  tag: string;
  duration: string;
  views: string;
}

export interface ServiceProcessStep {
  num: string;
  title: string;
  description: string;
  image: string;
}

export interface ServiceStatItem {
  value: string;
  label: string;
}

export interface ServiceFaqItem {
  q: string;
  a: string;
}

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

export function getDefaultServiceDetails(key: string) {
  const normKey = (key || "").toLowerCase();

  const isWedding = normKey === "3" || normKey.includes("wedding");
  const isOnline = normKey === "1" || normKey.includes("online");
  const isFitness = normKey === "2" || normKey.includes("fitness") || normKey.includes("combo");

  if (isWedding) {
    return {
      stats: [
        { value: "700+", label: "Weddings Choreographed" },
        { value: "12+", label: "Years of Experience" },
        { value: "15+", label: "Countries Reached" },
        { value: "100%", label: "Beginner Friendly" },
      ],
      processTitle: "Our Wedding Choreography Process",
      processSubtitle: "A simple, step-by-step and stress-free journey to your dream performance",
      processSteps: [
        {
          num: "01",
          title: "Book a Consultation",
          description: "Share your wedding details, events, dates, and performance requirements with us to begin.",
          image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&h=500&q=80",
        },
        {
          num: "02",
          title: "We Help You Select Songs",
          description: "We will guide you in choosing songs that match your personalities, themes, and celebrations.",
          image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&h=500&q=80",
        },
        {
          num: "03",
          title: "Custom Audio Mix & Choreography",
          description: "Our team designs your custom sound mix and choreographs steps tailored specifically to your comfort level.",
          image: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&h=500&q=80",
        },
        {
          num: "04",
          title: "Structured Timeline Roadmap",
          description: "Receive a custom practice schedule and step-by-step recorded video tutorials to guide your learning.",
          image: "https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=800&h=500&q=80",
        },
        {
          num: "05",
          title: "Interactive Rehearsals",
          description: "Join virtual Zoom practice sessions or in-person studio rehearsals with our professional instructors.",
          image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&h=500&q=80",
        },
        {
          num: "06",
          title: "Showstopper Performance",
          description: "Shine on stage with maximum confidence, grace, and perfect coordination, creating magic.",
          image: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&h=500&q=80",
        },
      ],
      bookingTitle: "Plan Your Dream Performance",
      bookingDesc: "Share your wedding dates, events, and vision. We'll craft choreography that matches your comfort level and celebration style.",
      ctaLabel: "BOOK WEDDING CONSULTATION",
      faq: [
        { q: "How far in advance should I book?", a: "We recommend booking at least 2–3 months before your wedding date for the best experience." },
        { q: "Can I do this online?", a: "Absolutely! Our virtual packages are delivered via Zoom with full-HD session recording for review." },
        { q: "How many people can join?", a: "We handle groups of all sizes — from intimate couples to large sangeet groups of 30+." },
      ],
      routineVideos: DEFAULT_ROUTINE_VIDEOS,
      studentVideos: DEFAULT_STUDENT_VIDEOS,
      testimonialVideos: DEFAULT_TESTIMONIAL_VIDEOS,
    };
  }

  if (isOnline) {
    return {
      stats: [
        { value: "5000+", label: "Active Students" },
        { value: "15+", label: "Dance Styles Taught" },
        { value: "500+", label: "Live Zoom Batches" },
        { value: "100%", label: "Interactive Learning" },
      ],
      processTitle: "Our Online Class Process",
      processSubtitle: "An interactive, structured roadmap to mastering your favorite dance styles",
      processSteps: [
        {
          num: "01",
          title: "Select Your Style & Batch",
          description: "Choose from Bollywood, Hip Hop, Semi-Classical, Contemporary, and beginner-friendly sessions.",
          image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&h=500&q=80",
        },
        {
          num: "02",
          title: "Get Your Zoom Link",
          description: "Receive your private interactive class links, batch schedules, and student dashboard log-ins.",
          image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&h=500&q=80",
        },
        {
          num: "03",
          title: "Join Live Interactive Sessions",
          description: "Dance live with instructors giving real-time posture corrections and step breakdowns.",
          image: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&h=500&q=80",
        },
        {
          num: "04",
          title: "Access Class Recordings",
          description: "Review HD class recordings and practice routine recaps anytime on your member portal.",
          image: "https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=800&h=500&q=80",
        },
      ],
      bookingTitle: "Book Your Live Class Trial",
      bookingDesc: "Experience the energy of Garima Dance Productions live. Reserve your free trial slot in seconds.",
      ctaLabel: "BOOK A FREE TRIAL",
      faq: [
        { q: "What device do I need?", a: "Any laptop, tablet, or smartphone with Zoom installed and a stable internet connection." },
        { q: "What if I miss a live class?", a: "HD recordings of every session are uploaded to your dashboard within 2 hours." },
      ],
      routineVideos: DEFAULT_ROUTINE_VIDEOS,
      studentVideos: DEFAULT_STUDENT_VIDEOS,
      testimonialVideos: DEFAULT_TESTIMONIAL_VIDEOS,
    };
  }

  // Default / Fitness / Custom
  return {
    stats: [
      { value: "10+", label: "Years Teaching" },
      { value: "5K+", label: "Students Trained" },
      { value: "200+", label: "Programs Delivered" },
      { value: "100%", label: "Expert Led" },
    ],
    processTitle: "How It Works",
    processSubtitle: "Expert-led training tailored to your goals, schedule, and skill level.",
    processSteps: [
      {
        num: "01",
        title: "Discovery & Goal Setting",
        description: "We understand your goals and map a clear learning path.",
        image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&h=500&q=80",
      },
      {
        num: "02",
        title: "Personalised Program Design",
        description: "Our instructors design routines and sessions tailored to your level.",
        image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&h=500&q=80",
      },
      {
        num: "03",
        title: "Guided Sessions & Practice",
        description: "Live or guided practice with corrections, feedback, and milestones.",
        image: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&h=500&q=80",
      },
      {
        num: "04",
        title: "Progress & Performance",
        description: "Celebrate progress with confidence — ready for stage, events, or fitness.",
        image: "https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=800&h=500&q=80",
      },
    ],
    bookingTitle: "Start Your Journey",
    bookingDesc: "Connect with our instructors and take your first step toward artistic excellence.",
    ctaLabel: "BOOK A CONSULTATION",
    faq: [
      { q: "Do I need previous dance experience?", a: "Not at all. We welcome dancers of every experience level." },
      { q: "How do I register?", a: "Fill in the consultation form or chat directly on WhatsApp with our team." },
    ],
    routineVideos: DEFAULT_ROUTINE_VIDEOS,
    studentVideos: DEFAULT_STUDENT_VIDEOS,
    testimonialVideos: DEFAULT_TESTIMONIAL_VIDEOS,
  };
}
