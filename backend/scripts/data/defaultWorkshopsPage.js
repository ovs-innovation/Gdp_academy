const DEFAULT_WORKSHOPS_PAGE = {
  offerBannerText: "Hurry up! Offer for limited period only",
  showCountdown: true,
  countdownEnd: "",
  tabFreeLabel: "FREE CONTENT",
  tabVideosLabel: "VIDEOS",
  featuredTitle: "Bollywood & Wedding Choreography Masterclass 2026",
  featuredBadges: ["Lifetime Access", "Course Certificate", "Live Sessions"],
  featuredDescription:
    "Master Bollywood routines, wedding sangeet choreography, and stage presence with GDP mentors.",
  featuredPerks: [
    "Live interactive Zoom sessions",
    "Lifetime recorded access",
    "Certificate of completion",
    "Choreography notes & music pack",
    "WhatsApp mentor support",
    "Performance showcase opportunity",
  ],
  featuredImage:
    "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=900&h=700&q=80",
  featuredPrice: "₹999",
  featuredOriginalPrice: "₹1,999",
  featuredDiscount: "50%",
  ctaText: "BUY NOW",
  ctaLink: "/contact?source=workshop-featured",
  socialProofStars: "5.0",
  socialProofReviews: "500+ Verified Reviews",
  trustedByText: "Trusted By 2,500+ Students",
  valueBlocks: [
    {
      eyebrow: "Become Stage Ready",
      title: "Start for Only ₹999",
      badge: "Beginner Friendly",
      tag: "Stage Choreography",
      description:
        "Go from basic warm-up grooves to a complete, camera-ready routine with beat-by-beat breakdowns anyone can follow.",
      highlights: [
        "Body isolation, groove & clean footwork transitions",
        "Live mentor feedback + full HD lifetime replay",
        "Structured choreography counts & audio track pack",
      ],
      image: "/svc-hiphop.webp",
    },
    {
      eyebrow: "2,500+ Students Joined",
      title: "Now It Is Your Turn",
      badge: "2,500+ Alumni",
      tag: "Guided Community",
      description:
        "Students join GDP because every batch blends structured technique with warm encouragement — zero judgment on day one.",
      highlights: [
        "Overcome rhythm hesitation in small guided cohorts",
        "Direct WhatsApp feedback from GDP mentors",
        "Supportive community across India & abroad",
      ],
      image:
        "https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=900&q=85",
    },
    {
      eyebrow: "Zero to Stage Roadmap",
      title: "Learn Online or In Studio",
      badge: "Zoom + Studio HD",
      tag: "Hybrid Flexibility",
      description:
        "Train live over interactive two-way Zoom from anywhere in the world or step onto the studio floor with dual-angle clarity.",
      highlights: [
        "Slow-tempo (0.75x) breakdown before full speed",
        "Front & back mirror demos for effortless clarity",
        "Rewatch every module anytime on any device",
      ],
      image:
        "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=900&q=85",
    },
    {
      eyebrow: "Wedding to Showcase",
      title: "Perform With Confidence",
      badge: "Audience Ready",
      tag: "Performance & Sangeet",
      description:
        "Built for wedding sangeet stars, college performers, and reel creators — walk in shy, step onto stage fearless.",
      highlights: [
        "High-impact crowd hooks & memorable finale poses",
        "Personal mentor review on your practice video",
        "Live showcase & stage performance opportunities",
      ],
      image: "/svc-wedding.jpg",
    },
    {
      eyebrow: "₹20,000+ Value Pack",
      title: "ONLY ₹999",
      badge: "Best Student Value",
      tag: "All-Inclusive Pass",
      description:
        "One accessible workshop pass unlocks live choreography coaching, permanent video replays, music edits, and official certification.",
      highlights: [
        "Verified Certificate of Completion signed by GDP",
        "Lifetime recorded library + edited audio mix",
        "WhatsApp doubt clearing & routine notes",
      ],
      image: "/svc-stage.webp",
    },
  ],
  testimonialsHeading: "How This Workshop Changed Their Journey",
  testimonialsSubheading: "REVIEWS",
  trustTitle: "Why trust us?",
  testimonials: [
    {
      name: "Priya Sharma",
      role: "Wedding Client",
      quote:
        "GDP made our sangeet performance feel effortless — from zero dance background to confident stage presence.",
    },
    {
      name: "Arjun Mehta",
      role: "Online Student",
      quote:
        "Live Zoom workshops feel just like an in-studio class. Lifetime recordings make it an excellent investment.",
    },
  ],
  aboutLabel: "About",
  aboutTitle: "Our Studio",
  instituteName: "Garima Dance Productions",
  instituteTags: [
    "Dance Training & Performance",
    "Wedding Choreography Experts",
    "15+ years experience",
  ],
  aboutText:
    "Welcome to Garima Dance Productions — a modern dance studio built to help students and performers grow with real stage-ready skills.",
  aboutStats: [
    { value: "15+", label: "Years" },
    { value: "700+", label: "Weddings" },
    { value: "50K+", label: "Students" },
  ],
  listSectionTitle: "Upcoming",
  listSectionHighlight: "Workshops",
  listSectionSubtitle: "Book your spot in our next live intensives",
  featuredLabel: "Featured Workshop",
  valuesSectionTitle: "Why join",
  valuesSectionHighlight: "GDP workshops",
  valuesSectionSubtitle:
    "Scroll to glide through what students learn, build, and walk away with inside every Garima Dance Productions workshop.",
};

const DEFAULT_WORKSHOPS_PAGE_CONTENT = {
  slug: "workshops",
  title: "Dance Workshops | Garima Dance Productions",
  content: DEFAULT_WORKSHOPS_PAGE,
  metaTitle: "Dance Workshops | Garima Dance Productions",
  metaDescription:
    "Join intensive Bollywood, wedding choreography & performance workshops at Garima Dance Productions.",
  status: "published",
};

module.exports = { DEFAULT_WORKSHOPS_PAGE, DEFAULT_WORKSHOPS_PAGE_CONTENT };
