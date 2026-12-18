import React, { useEffect, useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { CMSAPI, type ApiCMSContent } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Trash2,
  Edit2,
  Save,
  X,
  Video,
  ListOrdered,
  HelpCircle,
  BarChart3,
  Layers,
  Sparkles,
  CalendarClock,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { MediaUrlField } from "@/components/cms/MediaUrlField";
import { YoutubeUrlField } from "@/components/cms/YoutubeUrlField";
import { extractYoutubeVideoId, toYoutubeWatchUrl } from "@/lib/youtube";
import {
  getDefaultServiceDetails,
  DEFAULT_SCHEDULE_TITLE,
  DEFAULT_SCHEDULE_SUBTITLE,
  type ServiceProcessStep,
  type ServiceStatItem,
  type ServiceVideoItem,
  type ServiceFaqItem,
  type ServiceScheduleItem,
} from "@/lib/defaultServiceDetails";

const getText = (val: string | Record<string, string> | undefined): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  return val.en || Object.values(val)[0] || "";
};

const ServicesCMSPage = () => {
  const [services, setServices] = useState<ApiCMSContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState("hero");

  // 1. Hero & General
  const [key, setKey] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tagline, setTagline] = useState("");
  const [features, setFeatures] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [galleryUrl, setGalleryUrl] = useState("");
  const [youtubeId, setYoutubeId] = useState("");
  const [heroBadge, setHeroBadge] = useState("");
  const [theme, setTheme] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [fitnessHeroVideo, setFitnessHeroVideo] = useState("");
  const [fitnessHeroPoster, setFitnessHeroPoster] = useState("");
  const [fitnessHeroEyebrow, setFitnessHeroEyebrow] = useState("");
  const [fitnessHeroTitleLines, setFitnessHeroTitleLines] = useState(["", "", ""]);
  const [fitnessHeroDescription, setFitnessHeroDescription] = useState("");
  const [fitnessHeroPrimaryCta, setFitnessHeroPrimaryCta] = useState("");
  const [fitnessHeroSecondaryCta, setFitnessHeroSecondaryCta] = useState("");
  const [fitnessHeroScrollText, setFitnessHeroScrollText] = useState("");

  // 2. Numbers & Stats
  const [stats, setStats] = useState<ServiceStatItem[]>([]);

  // 3. Videos
  const [routineVideos, setRoutineVideos] = useState<ServiceVideoItem[]>([]);
  const [studentVideos, setStudentVideos] = useState<ServiceVideoItem[]>([]);
  const [testimonialVideos, setTestimonialVideos] = useState<ServiceVideoItem[]>([]);
  const [videoSectionCopy, setVideoSectionCopy] = useState({
    routineBadge: "",
    routineTitle: "",
    routineSubtitle: "",
    studentBadge: "",
    studentTitle: "",
    studentSubtitle: "",
    testimonialBadge: "",
    testimonialTitle: "",
    testimonialSubtitle: "",
  });

  // 4. Classes & Schedule
  const [scheduleTitle, setScheduleTitle] = useState(DEFAULT_SCHEDULE_TITLE);
  const [scheduleSubtitle, setScheduleSubtitle] = useState(DEFAULT_SCHEDULE_SUBTITLE);
  const [showSchedule, setShowSchedule] = useState(true);
  const [classSchedule, setClassSchedule] = useState<ServiceScheduleItem[]>([]);

  // 5. Timeline / How It Works
  const [processBadge, setProcessBadge] = useState("");
  const [processTitle, setProcessTitle] = useState("");
  const [processSubtitle, setProcessSubtitle] = useState("");
  const [processSteps, setProcessSteps] = useState<ServiceProcessStep[]>([]);

  // 5. Booking CTA & FAQs
  const [bookingTitle, setBookingTitle] = useState("");
  const [bookingDesc, setBookingDesc] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [faq, setFaq] = useState<ServiceFaqItem[]>([]);
  const [bookingBadge, setBookingBadge] = useState("");
  const [bookingWhatsappText, setBookingWhatsappText] = useState("");
  const [bookingFormTitle, setBookingFormTitle] = useState("");
  const [bookingFormDescription, setBookingFormDescription] = useState("");
  const [bookingFormButton, setBookingFormButton] = useState("");
  const [faqBadge, setFaqBadge] = useState("");
  const [faqTitlePrefix, setFaqTitlePrefix] = useState("");
  const [finalCtaTitle, setFinalCtaTitle] = useState("");
  const [finalCtaButton, setFinalCtaButton] = useState("");

  const { toast } = useToast();

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const data = await CMSAPI.list({ section: "services", limit: 100 });
      setServices(data.cms || []);
    } catch (err: any) {
      toast({ title: "Error loading services", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setKey("");
    setTitle("");
    setDescription("");
    setTagline("");
    setFeatures("");
    setImageUrl("");
    setGalleryUrl("");
    setYoutubeId("");
    setHeroBadge("");
    setTheme("");
    setIsActive(true);
    setFitnessHeroVideo("");
    setFitnessHeroPoster("");
    setFitnessHeroEyebrow("");
    setFitnessHeroTitleLines(["", "", ""]);
    setFitnessHeroDescription("");
    setFitnessHeroPrimaryCta("");
    setFitnessHeroSecondaryCta("");
    setFitnessHeroScrollText("");

    setStats([]);
    setRoutineVideos([]);
    setStudentVideos([]);
    setTestimonialVideos([]);
    setVideoSectionCopy({
      routineBadge: "",
      routineTitle: "",
      routineSubtitle: "",
      studentBadge: "",
      studentTitle: "",
      studentSubtitle: "",
      testimonialBadge: "",
      testimonialTitle: "",
      testimonialSubtitle: "",
    });

    setScheduleTitle(DEFAULT_SCHEDULE_TITLE);
    setScheduleSubtitle(DEFAULT_SCHEDULE_SUBTITLE);
    setShowSchedule(true);
    setClassSchedule([]);

    setProcessTitle("");
    setProcessBadge("");
    setProcessSubtitle("");
    setProcessSteps([]);

    setBookingTitle("");
    setBookingDesc("");
    setCtaLabel("");
    setFaq([]);
    setBookingBadge("");
    setBookingWhatsappText("");
    setBookingFormTitle("");
    setBookingFormDescription("");
    setBookingFormButton("");
    setFaqBadge("");
    setFaqTitlePrefix("");
    setFinalCtaTitle("");
    setFinalCtaButton("");
    setActiveTab("hero");
  };

  const startEdit = (svc: ApiCMSContent) => {
    setEditingId(svc._id);
    setKey(svc.key);
    setTitle(getText(svc.title));
    setDescription(getText(svc.description));

    const c = svc.content || {};
    const defaults = getDefaultServiceDetails(svc.key);

    setTagline(c.tagline || "");
    setFeatures(Array.isArray(c.features) ? c.features.join("\n") : "");
    setImageUrl(svc.images?.[0]?.url || "");
    setGalleryUrl(svc.images?.[1]?.url || "");
    setYoutubeId(toYoutubeWatchUrl(c.youtubeId || "") || c.youtubeId || "");
    setHeroBadge(c.heroBadge || "");
    setTheme(c.theme || "");
    setIsActive(svc.isActive);
    setFitnessHeroVideo(c.fitnessHeroVideo || "");
    setFitnessHeroPoster(c.fitnessHeroPoster || "");
    setFitnessHeroEyebrow(c.fitnessHeroEyebrow || "GARIMA DANCE PRODUCTIONS · FITNESS PROGRAMS");
    setFitnessHeroTitleLines(
      Array.isArray(c.fitnessHeroTitleLines) && c.fitnessHeroTitleLines.length
        ? [c.fitnessHeroTitleLines[0] || "", c.fitnessHeroTitleLines[1] || "", c.fitnessHeroTitleLines[2] || ""]
        : ["MOVE.", "SWEAT.", "TRANSFORM."],
    );
    setFitnessHeroDescription(
      c.fitnessHeroDescription ||
        "Discover a new way to stay active with energetic fitness sessions, expert guidance, and programs designed to help you feel stronger, healthier, and more confident.",
    );
    setFitnessHeroPrimaryCta(c.fitnessHeroPrimaryCta || "START YOUR FITNESS JOURNEY");
    setFitnessHeroSecondaryCta(c.fitnessHeroSecondaryCta || "Check Timing");
    setFitnessHeroScrollText(c.fitnessHeroScrollText || "SCROLL TO EXPLORE");
    setVideoSectionCopy({
      routineBadge: c.routineSectionBadge || "CHOREOGRAPHY",
      routineTitle: c.routineSectionTitle || "Routine Choreographies With Us",
      routineSubtitle:
        c.routineSectionSubtitle ||
        "Explore signature routine breakdowns and energetic choreography sessions taught at GDP.",
      studentBadge: c.studentSectionBadge || "STUDENT SHOWCASES",
      studentTitle: c.studentSectionTitle || "Performed by Students",
      studentSubtitle:
        c.studentSectionSubtitle ||
        "Watch our talented students shine in live performances, annual recitals, and studio showcases.",
      testimonialBadge: c.testimonialSectionBadge || "STUDENT STORIES & REVIEWS",
      testimonialTitle: c.testimonialSectionTitle || "Why Students Love GDP",
      testimonialSubtitle:
        c.testimonialSectionSubtitle ||
        "Real experiences, transformations, and heartfelt reviews from students across the globe.",
    });

    // Stats
    if (Array.isArray(c.stats) && c.stats.length > 0) {
      setStats(c.stats);
    } else {
      setStats(defaults.stats);
    }

    // Videos
    if (Array.isArray(c.routineVideos) && c.routineVideos.length > 0) {
      setRoutineVideos(c.routineVideos);
    } else {
      setRoutineVideos(defaults.routineVideos);
    }

    if (Array.isArray(c.studentVideos) && c.studentVideos.length > 0) {
      setStudentVideos(c.studentVideos);
    } else {
      setStudentVideos(defaults.studentVideos);
    }

    if (Array.isArray(c.testimonialVideos) && c.testimonialVideos.length > 0) {
      setTestimonialVideos(c.testimonialVideos);
    } else {
      setTestimonialVideos(defaults.testimonialVideos);
    }

    // Classes & Schedule
    setScheduleTitle(c.scheduleTitle || defaults.scheduleTitle);
    setScheduleSubtitle(c.scheduleSubtitle || defaults.scheduleSubtitle);
    setShowSchedule(c.showSchedule !== false);
    if (Array.isArray(c.classSchedule)) {
      setClassSchedule(c.classSchedule);
    } else {
      setClassSchedule(defaults.classSchedule);
    }

    // Process Timeline
    setProcessBadge(c.processBadge || "HOW IT WORKS");
    setProcessTitle(c.processTitle || defaults.processTitle);
    setProcessSubtitle(c.processSubtitle || defaults.processSubtitle);
    if (Array.isArray(c.processSteps) && c.processSteps.length > 0) {
      setProcessSteps(c.processSteps);
    } else {
      setProcessSteps(defaults.processSteps);
    }

    // Booking CTA & FAQs
    setBookingTitle(c.bookingTitle || defaults.bookingTitle);
    setBookingDesc(c.bookingDesc || defaults.bookingDesc);
    setCtaLabel(c.ctaLabel || defaults.ctaLabel);
    setBookingBadge(c.bookingBadge || "GET STARTED");
    setBookingWhatsappText(c.bookingWhatsappText || "Chat on WhatsApp");
    setBookingFormTitle(c.bookingFormTitle || `Enquire about ${getText(svc.title)}`);
    setBookingFormDescription(
      c.bookingFormDescription ||
        `Opens the same trial form, with ${getText(svc.title)} already selected.`,
    );
    setBookingFormButton(c.bookingFormButton || "Book a free trial");
    setFaqBadge(c.faqBadge || "FAQ");
    setFaqTitlePrefix(c.faqTitlePrefix || "Questions About");
    setFinalCtaTitle(c.finalCtaTitle || defaults.finalCtaTitle);
    setFinalCtaButton(c.finalCtaButton || "VIEW ALL SERVICES");
    if (Array.isArray(c.faq) && c.faq.length > 0) {
      setFaq(c.faq);
    } else {
      setFaq(defaults.faq);
    }

    setIsAdding(false);
    setActiveTab("hero");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!key || !title) {
      toast({ title: "Title and Key are required", variant: "destructive" });
      return;
    }

    // Clean videos: extract proper YouTube video IDs
    const cleanVideos = (list: ServiceVideoItem[]) =>
      list.map((v, idx) => ({
        ...v,
        id: v.id || `vid-${idx + 1}`,
        ytId: extractYoutubeVideoId(v.ytId) || v.ytId.trim(),
      }));

    const payload: Partial<ApiCMSContent> = {
      key: key.trim(),
      section: "services",
      title,
      description,
      content: {
        tagline: tagline.trim(),
        heroBadge: heroBadge.trim() || undefined,
        theme: theme || undefined,
        features: features
          .split(/[\n,]/)
          .map((f) => f.trim())
          .filter(Boolean),
        youtubeId: extractYoutubeVideoId(youtubeId) || youtubeId.trim() || undefined,
        fitnessHeroVideo: fitnessHeroVideo.trim(),
        fitnessHeroPoster: fitnessHeroPoster.trim(),
        fitnessHeroEyebrow: fitnessHeroEyebrow.trim(),
        fitnessHeroTitleLines: fitnessHeroTitleLines
          .map((line) => line.trim())
          .filter(Boolean),
        fitnessHeroDescription: fitnessHeroDescription.trim(),
        fitnessHeroPrimaryCta: fitnessHeroPrimaryCta.trim(),
        fitnessHeroSecondaryCta: fitnessHeroSecondaryCta.trim(),
        fitnessHeroScrollText: fitnessHeroScrollText.trim(),

        // Numbers / Stats
        stats: stats.filter((s) => s.value || s.label),

        // 3 Video Sections
        routineVideos: cleanVideos(routineVideos),
        studentVideos: cleanVideos(studentVideos),
        testimonialVideos: cleanVideos(testimonialVideos),
        routineSectionBadge: videoSectionCopy.routineBadge.trim(),
        routineSectionTitle: videoSectionCopy.routineTitle.trim(),
        routineSectionSubtitle: videoSectionCopy.routineSubtitle.trim(),
        studentSectionBadge: videoSectionCopy.studentBadge.trim(),
        studentSectionTitle: videoSectionCopy.studentTitle.trim(),
        studentSectionSubtitle: videoSectionCopy.studentSubtitle.trim(),
        testimonialSectionBadge: videoSectionCopy.testimonialBadge.trim(),
        testimonialSectionTitle: videoSectionCopy.testimonialTitle.trim(),
        testimonialSectionSubtitle: videoSectionCopy.testimonialSubtitle.trim(),

        // Classes & Weekly Schedule
        scheduleTitle: scheduleTitle.trim() || DEFAULT_SCHEDULE_TITLE,
        scheduleSubtitle: scheduleSubtitle.trim(),
        showSchedule,
        classSchedule: classSchedule
          .filter((s) => s.day.trim() || s.time.trim())
          .map((s, idx) => ({
            id: s.id || `sched-${Date.now()}-${idx}`,
            day: s.day.trim(),
            time: s.time.trim(),
            className: (s.className || "").trim() || undefined,
          })),

        // Timeline Process
        processBadge: processBadge.trim(),
        processTitle: processTitle.trim(),
        processSubtitle: processSubtitle.trim(),
        processSteps: processSteps.filter((step) => step.title || step.description),

        // Booking CTA & FAQs
        bookingTitle: bookingTitle.trim(),
        bookingDesc: bookingDesc.trim(),
        ctaLabel: ctaLabel.trim(),
        bookingBadge: bookingBadge.trim(),
        bookingWhatsappText: bookingWhatsappText.trim(),
        bookingFormTitle: bookingFormTitle.trim(),
        bookingFormDescription: bookingFormDescription.trim(),
        bookingFormButton: bookingFormButton.trim(),
        faq: faq.filter((item) => item.q || item.a),
        faqBadge: faqBadge.trim(),
        faqTitlePrefix: faqTitlePrefix.trim(),
        finalCtaTitle: finalCtaTitle.trim(),
        finalCtaButton: finalCtaButton.trim(),
      },
      images: [
        ...(imageUrl ? [{ url: imageUrl.trim(), alt: title, order: 0 }] : []),
        ...(galleryUrl ? [{ url: galleryUrl.trim(), alt: `${title} gallery`, order: 1 }] : []),
      ],
      isActive,
    };

    try {
      await CMSAPI.save(payload);
      toast({ title: editingId ? "Service updated successfully" : "Service created successfully" });
      setEditingId(null);
      setIsAdding(false);
      resetForm();
      loadServices();
    } catch (err: any) {
      toast({ title: "Failed to save service", description: err.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this service? This will remove its CMS data.")) return;
    try {
      await CMSAPI.delete(id);
      toast({ title: "Service deleted" });
      loadServices();
    } catch (err: any) {
      toast({ title: "Failed to delete", description: err.message, variant: "destructive" });
    }
  };

  // Helper UI mutators
  const updateStat = (index: number, field: keyof ServiceStatItem, value: string) => {
    const next = [...stats];
    next[index] = { ...next[index], [field]: value };
    setStats(next);
  };

  const addStat = () => {
    setStats([...stats, { value: "100+", label: "Happy Dancers" }]);
  };

  const removeStat = (index: number) => {
    setStats(stats.filter((_, i) => i !== index));
  };

  // Video mutators
  const updateVideoItem = (
    list: ServiceVideoItem[],
    setList: React.Dispatch<React.SetStateAction<ServiceVideoItem[]>>,
    index: number,
    field: keyof ServiceVideoItem,
    value: string
  ) => {
    const next = [...list];
    next[index] = { ...next[index], [field]: value };
    setList(next);
  };

  const addVideoItem = (
    list: ServiceVideoItem[],
    setList: React.Dispatch<React.SetStateAction<ServiceVideoItem[]>>,
    defaultTag: string
  ) => {
    setList([
      ...list,
      {
        id: `vid-${Date.now()}`,
        ytId: "",
        title: "New Video Showcase",
        tag: defaultTag,
        duration: "1:00",
        views: "10K views",
      },
    ]);
  };

  const removeVideoItem = (
    list: ServiceVideoItem[],
    setList: React.Dispatch<React.SetStateAction<ServiceVideoItem[]>>,
    index: number
  ) => {
    setList(list.filter((_, i) => i !== index));
  };

  // Timeline Step mutators
  const updateStep = (index: number, field: keyof ServiceProcessStep, value: string) => {
    const next = [...processSteps];
    next[index] = { ...next[index], [field]: value };
    setProcessSteps(next);
  };

  const addStep = () => {
    const nextNum = String(processSteps.length + 1).padStart(2, "0");
    setProcessSteps([
      ...processSteps,
      {
        num: nextNum,
        title: "New Process Milestone",
        description: "Explain this step of the service journey.",
        image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&h=500&q=80",
      },
    ]);
  };

  const removeStep = (index: number) => {
    setProcessSteps(processSteps.filter((_, i) => i !== index));
  };

  const moveStep = (index: number, direction: "up" | "down") => {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= processSteps.length) return;
    const next = [...processSteps];
    const temp = next[index];
    next[index] = next[target];
    next[target] = temp;
    setProcessSteps(next);
  };

  // FAQ mutators
  const updateFaq = (index: number, field: keyof ServiceFaqItem, value: string) => {
    const next = [...faq];
    next[index] = { ...next[index], [field]: value };
    setFaq(next);
  };

  const addFaq = () => {
    setFaq([...faq, { q: "Frequently asked question?", a: "Detailed answer..." }]);
  };

  const removeFaq = (index: number) => {
    setFaq(faq.filter((_, i) => i !== index));
  };

  // Classes & Schedule mutators
  const updateScheduleItem = (
    index: number,
    field: keyof ServiceScheduleItem,
    value: string
  ) => {
    const next = [...classSchedule];
    next[index] = { ...next[index], [field]: value };
    setClassSchedule(next);
  };

  const addScheduleItem = () => {
    setClassSchedule([
      ...classSchedule,
      {
        id: `sched-${Date.now()}`,
        day: "MON & FRI",
        time: "6 TO 7PM",
        className: "",
      },
    ]);
  };

  const removeScheduleItem = (index: number) => {
    setClassSchedule(classSchedule.filter((_, i) => i !== index));
  };

  const moveScheduleItem = (index: number, direction: "up" | "down") => {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= classSchedule.length) return;
    const next = [...classSchedule];
    const temp = next[index];
    next[index] = next[target];
    next[target] = temp;
    setClassSchedule(next);
  };

  const loadDefaultScheduleForCurrentKey = () => {
    const defaults = getDefaultServiceDetails(key);
    setClassSchedule(defaults.classSchedule);
    if (!scheduleTitle.trim()) setScheduleTitle(defaults.scheduleTitle);
    if (!scheduleSubtitle.trim()) setScheduleSubtitle(defaults.scheduleSubtitle);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between animate-fade-in">
          <div>
            <h1 className="font-display text-2xl tracking-tight text-foreground sm:text-3xl">
              Services & Detail Pages CMS
            </h1>
            <p className="mt-1 text-muted-foreground">
              Full control over every service page: headings, descriptions, stats, videos, timeline steps, images, and FAQs.
            </p>
          </div>
          {!isAdding && !editingId && (
            <Button
              onClick={() => {
                setIsAdding(true);
                resetForm();
              }}
              className="gap-2 gradient-primary text-primary-foreground hover:opacity-90"
            >
              <Plus className="h-4 w-4" /> Add Service
            </Button>
          )}
        </div>

        {/* Edit / Add Form with Tabs */}
        {(isAdding || editingId) && (
          <Card className="border-border bg-card p-6 animate-slide-up shadow-lg">
            <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
              <div>
                <h3 className="text-xl font-bold text-foreground">
                  {editingId ? `Editing: ${title || key}` : "Add New Service Page"}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Page link: /services/{key || "[slug]"}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAdding(false);
                    setEditingId(null);
                    resetForm();
                  }}
                >
                  <X className="h-4 w-4 mr-1.5" /> Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleSave}
                  className="gradient-primary text-primary-foreground"
                >
                  <Save className="h-4 w-4 mr-1.5" /> Save Changes
                </Button>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid grid-cols-2 md:grid-cols-6 bg-muted/60 p-1 mb-6">
                  <TabsTrigger value="hero" className="gap-1.5 text-xs md:text-sm">
                    <Layers className="h-3.5 w-3.5" /> Hero & Info
                  </TabsTrigger>
                  <TabsTrigger value="stats" className="gap-1.5 text-xs md:text-sm">
                    <BarChart3 className="h-3.5 w-3.5" /> Stats Numbers
                  </TabsTrigger>
                  <TabsTrigger value="videos" className="gap-1.5 text-xs md:text-sm">
                    <Video className="h-3.5 w-3.5" /> Videos (3 Rows)
                  </TabsTrigger>
                  <TabsTrigger value="schedule" className="gap-1.5 text-xs md:text-sm">
                    <CalendarClock className="h-3.5 w-3.5" /> Classes & Schedule
                  </TabsTrigger>
                  <TabsTrigger value="process" className="gap-1.5 text-xs md:text-sm">
                    <ListOrdered className="h-3.5 w-3.5" /> Timeline Steps
                  </TabsTrigger>
                  <TabsTrigger value="cta-faq" className="gap-1.5 text-xs md:text-sm">
                    <HelpCircle className="h-3.5 w-3.5" /> CTA & FAQ
                  </TabsTrigger>
                </TabsList>

                {/* ─── TAB 1: HERO & GENERAL ─── */}
                <TabsContent value="hero" className="space-y-5">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="key">Unique Key / Slug</Label>
                      <Input
                        id="key"
                        value={key}
                        onChange={(e) => setKey(e.target.value)}
                        disabled={!!editingId}
                        placeholder="e.g. 3, wedding, online-dance-classes"
                        required
                        className="bg-muted/50"
                      />
                      <p className="text-[11px] text-muted-foreground">
                        Used in website URL (/services/{key || "slug"}).
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="title">Service Heading / Title</Label>
                      <Input
                        id="title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Wedding Choreography"
                        required
                        className="bg-muted/50 font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="heroBadge">Hero Badge (Text above title)</Label>
                      <Input
                        id="heroBadge"
                        value={heroBadge}
                        onChange={(e) => setHeroBadge(e.target.value)}
                        placeholder="e.g. Wedding & Sangeet Specialists"
                        className="bg-muted/50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tagline">Subheading / Tagline</Label>
                      <Input
                        id="tagline"
                        value={tagline}
                        onChange={(e) => setTagline(e.target.value)}
                        placeholder="e.g. Your home. Your pace. Your dance journey."
                        className="bg-muted/50"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Main Description Text</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe what this service offers..."
                      className="bg-muted/50 min-h-[90px]"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="features">Badge Slider Items (One per line)</Label>
                    <Textarea
                      id="features"
                      value={features}
                      onChange={(e) => setFeatures(e.target.value)}
                      placeholder={"Expert instruction tailored to your level\nFlexible online and in-person options\nSupportive, professional training environment"}
                      className="bg-muted/50 min-h-[90px]"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      These appear in the animated auto-scrolling badge slider below the hero image.
                    </p>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <MediaUrlField
                        label="Hero / Main Service Image"
                        hint="Displayed on the service detail hero and homepage service cards"
                        value={imageUrl}
                        onChange={setImageUrl}
                      />
                    </div>
                    <div className="space-y-2">
                      <MediaUrlField
                        label="Gallery Strip Image (Optional)"
                        hint="Second highlight image shown on the service page"
                        value={galleryUrl}
                        onChange={setGalleryUrl}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <YoutubeUrlField
                      label="Hero YouTube Video (Optional)"
                      hint="Paste full YouTube watch link (e.g. https://youtube.com/watch?v=...)"
                      websiteLocation="Service Detail → Hero Video Modal"
                      value={youtubeId}
                      onChange={setYoutubeId}
                    />

                    <div className="space-y-2">
                      <Label htmlFor="theme">Accent Theme Color</Label>
                      <select
                        id="theme"
                        value={theme}
                        onChange={(e) => setTheme(e.target.value)}
                        className="w-full rounded-md border border-input bg-muted/50 p-2.5 text-foreground text-sm"
                      >
                        <option value="">Auto (derived from category)</option>
                        <option value="wedding">Wedding (Warm Orange #FF6A00)</option>
                        <option value="online">Online Dance (Purple #634BFA)</option>
                        <option value="recorded">Pre-Recorded (Cyan #1EFFE4)</option>
                        <option value="wellness">Wellness (Green #10B981)</option>
                        <option value="fitness">Fitness (Red #EF4444)</option>
                        <option value="dance">Dance Studio (Default)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2 max-w-xs">
                    <Label htmlFor="isActive">Service Visibility</Label>
                    <select
                      id="isActive"
                      value={String(isActive)}
                      onChange={(e) => setIsActive(e.target.value === "true")}
                      className="w-full rounded-md border border-input bg-muted/50 p-2 text-foreground text-sm"
                    >
                      <option value="true">Active & Visible on Website</option>
                      <option value="false">Hidden / Draft</option>
                    </select>
                  </div>

                  <div className="space-y-4 rounded-xl border border-primary/30 bg-primary/5 p-4">
                    <div>
                      <h4 className="font-semibold text-foreground">Fitness Background Hero</h4>
                      <p className="text-xs text-muted-foreground">
                        Used on fitness-themed service pages. Leave media blank to keep the current site defaults.
                      </p>
                    </div>
                    <div className="max-w-2xl">
                      <MediaUrlField
                        label="Background Video"
                        hint="Upload or paste an MP4/WebM URL."
                        value={fitnessHeroVideo}
                        onChange={setFitnessHeroVideo}
                        mediaType="video"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fitnessHeroEyebrow">Eyebrow Text</Label>
                      <Input
                        id="fitnessHeroEyebrow"
                        value={fitnessHeroEyebrow}
                        onChange={(e) => setFitnessHeroEyebrow(e.target.value)}
                        placeholder="GARIMA DANCE PRODUCTIONS · FITNESS PROGRAMS"
                        className="bg-card"
                      />
                    </div>
                    <div className="grid gap-3 md:grid-cols-3">
                      {fitnessHeroTitleLines.map((line, index) => (
                        <div key={index} className="space-y-2">
                          <Label htmlFor={`fitnessHeroTitle${index + 1}`}>Title line {index + 1}</Label>
                          <Input
                            id={`fitnessHeroTitle${index + 1}`}
                            value={line}
                            onChange={(e) =>
                              setFitnessHeroTitleLines((current) =>
                                current.map((item, lineIndex) =>
                                  lineIndex === index ? e.target.value : item,
                                ),
                              )
                            }
                            placeholder={["MOVE.", "SWEAT.", "TRANSFORM."][index]}
                            className="bg-card"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fitnessHeroDescription">Hero Description</Label>
                      <Textarea
                        id="fitnessHeroDescription"
                        value={fitnessHeroDescription}
                        onChange={(e) => setFitnessHeroDescription(e.target.value)}
                        className="min-h-[75px] bg-card"
                      />
                    </div>
                    <div className="grid gap-3 md:grid-cols-3">
                      <div className="space-y-2">
                        <Label htmlFor="fitnessHeroPrimaryCta">Primary Button</Label>
                        <Input
                          id="fitnessHeroPrimaryCta"
                          value={fitnessHeroPrimaryCta}
                          onChange={(e) => setFitnessHeroPrimaryCta(e.target.value)}
                          className="bg-card"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="fitnessHeroSecondaryCta">Secondary Button</Label>
                        <Input
                          id="fitnessHeroSecondaryCta"
                          value={fitnessHeroSecondaryCta}
                          onChange={(e) => setFitnessHeroSecondaryCta(e.target.value)}
                          className="bg-card"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="fitnessHeroScrollText">Scroll Indicator</Label>
                        <Input
                          id="fitnessHeroScrollText"
                          value={fitnessHeroScrollText}
                          onChange={(e) => setFitnessHeroScrollText(e.target.value)}
                          className="bg-card"
                        />
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* ─── TAB 2: NUMBERS & STATS ─── */}
                <TabsContent value="stats" className="space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <div>
                      <h4 className="font-semibold text-foreground">Numbers / Stats Grid</h4>
                      <p className="text-xs text-muted-foreground">
                        The 4 stats displayed right below the Hero CTA button on this service page.
                      </p>
                    </div>
                    <Button type="button" size="sm" variant="outline" onClick={addStat} className="gap-1 text-xs">
                      <Plus className="h-3.5 w-3.5" /> Add Stat
                    </Button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {stats.map((stat, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 p-3 rounded-lg border border-border bg-muted/30"
                      >
                        <div className="w-24">
                          <Label className="text-[10px] text-muted-foreground uppercase">Value</Label>
                          <Input
                            value={stat.value}
                            onChange={(e) => updateStat(idx, "value", e.target.value)}
                            placeholder="10+"
                            className="bg-card font-bold text-primary"
                          />
                        </div>
                        <div className="flex-1">
                          <Label className="text-[10px] text-muted-foreground uppercase">Label</Label>
                          <Input
                            value={stat.label}
                            onChange={(e) => updateStat(idx, "label", e.target.value)}
                            placeholder="YEARS TEACHING"
                            className="bg-card text-xs"
                          />
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeStat(idx)}
                          className="mt-4"
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                {/* ─── TAB 3: VIDEOS (3 SECTIONS) ─── */}
                <TabsContent value="videos" className="space-y-8">
                  <div className="space-y-4 rounded-xl border border-border bg-muted/20 p-4">
                    <div>
                      <h4 className="font-semibold text-foreground">Video Section Headings & Copy</h4>
                      <p className="text-xs text-muted-foreground">
                        Customize the badge, title, and description shown above each video row.
                      </p>
                    </div>
                    {([
                      ["routine", "Routine Choreographies"],
                      ["student", "Student Showcases"],
                      ["testimonial", "Student Stories & Reviews"],
                    ] as const).map(([section, label]) => (
                      <div key={section} className="grid gap-3 rounded-lg border border-border/60 bg-card p-3 md:grid-cols-3">
                        <div className="space-y-2">
                          <Label>{label} Badge</Label>
                          <Input
                            value={videoSectionCopy[`${section}Badge` as keyof typeof videoSectionCopy]}
                            onChange={(e) =>
                              setVideoSectionCopy((current) => ({
                                ...current,
                                [`${section}Badge`]: e.target.value,
                              }))
                            }
                            className="bg-muted/50"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{label} Title</Label>
                          <Input
                            value={videoSectionCopy[`${section}Title` as keyof typeof videoSectionCopy]}
                            onChange={(e) =>
                              setVideoSectionCopy((current) => ({
                                ...current,
                                [`${section}Title`]: e.target.value,
                              }))
                            }
                            className="bg-muted/50"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{label} Description</Label>
                          <Textarea
                            value={videoSectionCopy[`${section}Subtitle` as keyof typeof videoSectionCopy]}
                            onChange={(e) =>
                              setVideoSectionCopy((current) => ({
                                ...current,
                                [`${section}Subtitle`]: e.target.value,
                              }))
                            }
                            className="min-h-[40px] bg-muted/50"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Section A: Routine Choreographies */}
                  <div className="space-y-4 rounded-xl border border-border bg-muted/20 p-4">
                    <div className="flex items-center justify-between border-b border-border pb-2">
                      <div>
                        <h4 className="font-semibold text-foreground flex items-center gap-1.5">
                          <Sparkles className="h-4 w-4 text-amber-500" /> Routine Choreographies with Us
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          Video cards showcasing routine combinations and studio choreographies.
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => addVideoItem(routineVideos, setRoutineVideos, "Choreography")}
                        className="gap-1 text-xs"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Video
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {routineVideos.map((vid, idx) => (
                        <div key={vid.id || idx} className="grid gap-2 md:grid-cols-12 items-center p-3 rounded-lg border border-border bg-card">
                          <div className="md:col-span-4">
                            <Label className="text-[10px] text-muted-foreground">Title</Label>
                            <Input
                              value={vid.title}
                              onChange={(e) => updateVideoItem(routineVideos, setRoutineVideos, idx, "title", e.target.value)}
                              placeholder="Video Title"
                              className="text-xs"
                            />
                          </div>
                          <div className="md:col-span-3">
                            <Label className="text-[10px] text-muted-foreground">YouTube Link / ID</Label>
                            <Input
                              value={vid.ytId}
                              onChange={(e) => updateVideoItem(routineVideos, setRoutineVideos, idx, "ytId", e.target.value)}
                              placeholder="YouTube URL or ID"
                              className="text-xs font-mono"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <Label className="text-[10px] text-muted-foreground">Tag / Category</Label>
                            <Input
                              value={vid.tag}
                              onChange={(e) => updateVideoItem(routineVideos, setRoutineVideos, idx, "tag", e.target.value)}
                              placeholder="Tag"
                              className="text-xs"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <Label className="text-[10px] text-muted-foreground">Views / Duration</Label>
                            <Input
                              value={vid.views}
                              onChange={(e) => updateVideoItem(routineVideos, setRoutineVideos, idx, "views", e.target.value)}
                              placeholder="14K views"
                              className="text-xs"
                            />
                          </div>
                          <div className="md:col-span-1 flex justify-end">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeVideoItem(routineVideos, setRoutineVideos, idx)}
                              className="mt-3"
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Section B: Performed by Students */}
                  <div className="space-y-4 rounded-xl border border-border bg-muted/20 p-4">
                    <div className="flex items-center justify-between border-b border-border pb-2">
                      <div>
                        <h4 className="font-semibold text-foreground flex items-center gap-1.5">
                          <Sparkles className="h-4 w-4 text-sky-500" /> Performed by Students
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          Real stage recitals, workshop showcases, and student choreography captures.
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => addVideoItem(studentVideos, setStudentVideos, "Stage Performance")}
                        className="gap-1 text-xs"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Video
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {studentVideos.map((vid, idx) => (
                        <div key={vid.id || idx} className="grid gap-2 md:grid-cols-12 items-center p-3 rounded-lg border border-border bg-card">
                          <div className="md:col-span-4">
                            <Label className="text-[10px] text-muted-foreground">Title</Label>
                            <Input
                              value={vid.title}
                              onChange={(e) => updateVideoItem(studentVideos, setStudentVideos, idx, "title", e.target.value)}
                              placeholder="Performance Title"
                              className="text-xs"
                            />
                          </div>
                          <div className="md:col-span-3">
                            <Label className="text-[10px] text-muted-foreground">YouTube Link / ID</Label>
                            <Input
                              value={vid.ytId}
                              onChange={(e) => updateVideoItem(studentVideos, setStudentVideos, idx, "ytId", e.target.value)}
                              placeholder="YouTube URL or ID"
                              className="text-xs font-mono"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <Label className="text-[10px] text-muted-foreground">Tag</Label>
                            <Input
                              value={vid.tag}
                              onChange={(e) => updateVideoItem(studentVideos, setStudentVideos, idx, "tag", e.target.value)}
                              placeholder="Student Jam"
                              className="text-xs"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <Label className="text-[10px] text-muted-foreground">Views / Duration</Label>
                            <Input
                              value={vid.views}
                              onChange={(e) => updateVideoItem(studentVideos, setStudentVideos, idx, "views", e.target.value)}
                              placeholder="25K views"
                              className="text-xs"
                            />
                          </div>
                          <div className="md:col-span-1 flex justify-end">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeVideoItem(studentVideos, setStudentVideos, idx)}
                              className="mt-3"
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Section C: Why Students Love GDP */}
                  <div className="space-y-4 rounded-xl border border-border bg-muted/20 p-4">
                    <div className="flex items-center justify-between border-b border-border pb-2">
                      <div>
                        <h4 className="font-semibold text-foreground flex items-center gap-1.5">
                          <Sparkles className="h-4 w-4 text-emerald-500" /> Why Students Love GDP (Video Reviews)
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          Student testimonials, couple stories, and video feedback.
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => addVideoItem(testimonialVideos, setTestimonialVideos, "Student Review")}
                        className="gap-1 text-xs"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Video
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {testimonialVideos.map((vid, idx) => (
                        <div key={vid.id || idx} className="grid gap-2 md:grid-cols-12 items-center p-3 rounded-lg border border-border bg-card">
                          <div className="md:col-span-4">
                            <Label className="text-[10px] text-muted-foreground">Title / Dancer Story</Label>
                            <Input
                              value={vid.title}
                              onChange={(e) => updateVideoItem(testimonialVideos, setTestimonialVideos, idx, "title", e.target.value)}
                              placeholder="Story Headline"
                              className="text-xs"
                            />
                          </div>
                          <div className="md:col-span-3">
                            <Label className="text-[10px] text-muted-foreground">YouTube Link / ID</Label>
                            <Input
                              value={vid.ytId}
                              onChange={(e) => updateVideoItem(testimonialVideos, setTestimonialVideos, idx, "ytId", e.target.value)}
                              placeholder="YouTube URL or ID"
                              className="text-xs font-mono"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <Label className="text-[10px] text-muted-foreground">Badge / Role</Label>
                            <Input
                              value={vid.tag}
                              onChange={(e) => updateVideoItem(testimonialVideos, setTestimonialVideos, idx, "tag", e.target.value)}
                              placeholder="Student Story"
                              className="text-xs"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <Label className="text-[10px] text-muted-foreground">Review Label</Label>
                            <Input
                              value={vid.views}
                              onChange={(e) => updateVideoItem(testimonialVideos, setTestimonialVideos, idx, "views", e.target.value)}
                              placeholder="Student Review"
                              className="text-xs"
                            />
                          </div>
                          <div className="md:col-span-1 flex justify-end">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeVideoItem(testimonialVideos, setTestimonialVideos, idx)}
                              className="mt-3"
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                {/* ─── TAB 4: CLASSES & WEEKLY SCHEDULE ─── */}
                <TabsContent value="schedule" className="space-y-5">
                  <div className="grid gap-4 md:grid-cols-3 p-4 rounded-xl border border-border bg-muted/20">
                    <div className="space-y-2">
                      <Label htmlFor="scheduleTitle">Section Heading</Label>
                      <Input
                        id="scheduleTitle"
                        value={scheduleTitle}
                        onChange={(e) => setScheduleTitle(e.target.value)}
                        placeholder="Classes & Weekly Schedule"
                        className="bg-card font-semibold"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="scheduleSubtitle">Section Subtitle</Label>
                      <Input
                        id="scheduleSubtitle"
                        value={scheduleSubtitle}
                        onChange={(e) => setScheduleSubtitle(e.target.value)}
                        placeholder="Pick a day and time slot..."
                        className="bg-card"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="showSchedule">Section Visibility</Label>
                      <select
                        id="showSchedule"
                        value={String(showSchedule)}
                        onChange={(e) => setShowSchedule(e.target.value === "true")}
                        className="w-full rounded-md border border-input bg-card p-2 text-foreground text-sm"
                      >
                        <option value="true">Visible (after Why Students Love GDP)</option>
                        <option value="false">Hidden on Service Page</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
                    <div>
                      <h4 className="font-semibold text-foreground">
                        Day &amp; Time-wise Class Schedule
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        Displayed right after &ldquo;Why Students Love GDP&rdquo; with interactive day filter tabs.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={loadDefaultScheduleForCurrentKey}
                        className="text-xs"
                      >
                        Load Category Defaults
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={addScheduleItem}
                        className="gap-1 text-xs"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Class Slot
                      </Button>
                    </div>
                  </div>

                  <datalist id="gdp-schedule-days">
                    <option value="MON & FRI" />
                    <option value="TUE & THU" />
                    <option value="SAT & SUN" />
                    <option value="MON – FRI" />
                    <option value="MON – SUN" />
                    <option value="MONDAY" />
                    <option value="TUESDAY" />
                    <option value="WEDNESDAY" />
                    <option value="THURSDAY" />
                    <option value="FRIDAY" />
                    <option value="SATURDAY" />
                    <option value="SUNDAY" />
                  </datalist>

                  {classSchedule.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                      No classes added yet. Click <strong>Add Class Slot</strong> or{" "}
                      <strong>Load Category Defaults</strong>.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {classSchedule.map((slot, idx) => (
                        <div
                          key={slot.id || idx}
                          className="p-4 rounded-xl border border-border bg-card space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-primary">
                              Slot #{idx + 1} {slot.day ? `· ${slot.day}` : ""}
                            </span>
                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                disabled={idx === 0}
                                onClick={() => moveScheduleItem(idx, "up")}
                                title="Move Up"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                disabled={idx === classSchedule.length - 1}
                                onClick={() => moveScheduleItem(idx, "down")}
                                title="Move Down"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => removeScheduleItem(idx)}
                                title="Delete Slot"
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          </div>

                          <div className="grid gap-3 md:grid-cols-12">
                            <div className="md:col-span-4">
                              <Label className="text-[10px] text-muted-foreground">Days Label</Label>
                              <Input
                                list="gdp-schedule-days"
                                value={slot.day}
                                onChange={(e) => updateScheduleItem(idx, "day", e.target.value)}
                                placeholder="e.g. MON & FRI"
                                className="text-xs font-semibold uppercase"
                              />
                            </div>
                            <div className="md:col-span-5">
                              <Label className="text-[10px] text-muted-foreground">
                                Timings (separate multiple pills with comma)
                              </Label>
                              <Input
                                value={slot.time}
                                onChange={(e) => updateScheduleItem(idx, "time", e.target.value)}
                                placeholder="e.g. 6 TO 7PM or SAT 5 TO 6PM, SUN 11AM TO 12PM"
                                className="text-xs font-semibold"
                              />
                            </div>
                            <div className="md:col-span-3">
                              <Label className="text-[10px] text-muted-foreground">
                                Class / Batch Label (Optional)
                              </Label>
                              <Input
                                value={slot.className || ""}
                                onChange={(e) => updateScheduleItem(idx, "className", e.target.value)}
                                placeholder="Optional label"
                                className="text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                {/* ─── TAB 5: TIMELINE / HOW IT WORKS ─── */}
                <TabsContent value="process" className="space-y-5">
                  <div className="grid gap-4 md:grid-cols-3 p-4 rounded-xl border border-border bg-muted/20">
                    <div className="space-y-2">
                      <Label htmlFor="processBadge">Timeline Badge</Label>
                      <Input
                        id="processBadge"
                        value={processBadge}
                        onChange={(e) => setProcessBadge(e.target.value)}
                        placeholder="HOW IT WORKS"
                        className="bg-card"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="processTitle">Timeline Section Heading</Label>
                      <Input
                        id="processTitle"
                        value={processTitle}
                        onChange={(e) => setProcessTitle(e.target.value)}
                        placeholder="e.g. HOW IT WORKS / Our Wedding Choreography Process"
                        className="bg-card font-semibold"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="processSubtitle">Timeline Section Subtitle</Label>
                      <Input
                        id="processSubtitle"
                        value={processSubtitle}
                        onChange={(e) => setProcessSubtitle(e.target.value)}
                        placeholder="e.g. Expert-led training tailored to your goals, schedule, and skill level."
                        className="bg-card"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <div>
                      <h4 className="font-semibold text-foreground">Timeline Steps</h4>
                      <p className="text-xs text-muted-foreground">
                        Each card in the animated vertical timeline (desktop alternating, mobile clean text cards).
                      </p>
                    </div>
                    <Button type="button" size="sm" variant="outline" onClick={addStep} className="gap-1 text-xs">
                      <Plus className="h-3.5 w-3.5" /> Add Step
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {processSteps.map((step, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl border border-border bg-card space-y-3 transition-shadow hover:shadow-md"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center text-xs">
                              {step.num || String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="font-semibold text-foreground text-sm">
                              Step {step.num || idx + 1}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              disabled={idx === 0}
                              onClick={() => moveStep(idx, "up")}
                              title="Move Up"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              disabled={idx === processSteps.length - 1}
                              onClick={() => moveStep(idx, "down")}
                              title="Move Down"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeStep(idx)}
                              title="Delete Step"
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </div>

                        <div className="grid gap-3 md:grid-cols-12">
                          <div className="md:col-span-2">
                            <Label className="text-[10px] text-muted-foreground">Step Number</Label>
                            <Input
                              value={step.num}
                              onChange={(e) => updateStep(idx, "num", e.target.value)}
                              placeholder="01"
                              className="font-mono text-center font-bold"
                            />
                          </div>
                          <div className="md:col-span-10">
                            <Label className="text-[10px] text-muted-foreground">Step Title</Label>
                            <Input
                              value={step.title}
                              onChange={(e) => updateStep(idx, "title", e.target.value)}
                              placeholder="e.g. Discovery & Goal Setting"
                              className="font-semibold"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-[10px] text-muted-foreground">Step Description</Label>
                          <Textarea
                            value={step.description}
                            onChange={(e) => updateStep(idx, "description", e.target.value)}
                            placeholder="Explain what happens in this step..."
                            className="min-h-[60px] text-xs"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <MediaUrlField
                            label="Step Visual Image"
                            hint="Photo shown alongside this step on desktop screens"
                            value={step.image}
                            onChange={(url) => updateStep(idx, "image", url)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                {/* ─── TAB 5: BOOKING CTA & FAQS ─── */}
                <TabsContent value="cta-faq" className="space-y-6">
                  {/* Consultation / Booking CTA Section */}
                  <div className="space-y-4 p-4 rounded-xl border border-border bg-muted/20">
                    <h4 className="font-semibold text-foreground">Consultation / Booking Form Strip</h4>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="bookingTitle">Booking Section Heading</Label>
                        <Input
                          id="bookingTitle"
                          value={bookingTitle}
                          onChange={(e) => setBookingTitle(e.target.value)}
                          placeholder="e.g. Plan Your Dream Performance"
                          className="bg-card font-semibold"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="ctaLabel">CTA Button Text</Label>
                        <Input
                          id="ctaLabel"
                          value={ctaLabel}
                          onChange={(e) => setCtaLabel(e.target.value)}
                          placeholder="e.g. BOOK WEDDING CONSULTATION"
                          className="bg-card font-semibold"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bookingDesc">Booking Description Text</Label>
                      <Textarea
                        id="bookingDesc"
                        value={bookingDesc}
                        onChange={(e) => setBookingDesc(e.target.value)}
                        placeholder="Share your wedding dates, events, and vision..."
                        className="bg-card min-h-[70px]"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 rounded-xl border border-border bg-muted/20 p-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="bookingBadge">Booking Section Badge</Label>
                      <Input
                        id="bookingBadge"
                        value={bookingBadge}
                        onChange={(e) => setBookingBadge(e.target.value)}
                        className="bg-card"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bookingWhatsappText">WhatsApp Button Text</Label>
                      <Input
                        id="bookingWhatsappText"
                        value={bookingWhatsappText}
                        onChange={(e) => setBookingWhatsappText(e.target.value)}
                        className="bg-card"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bookingFormTitle">Enquiry Form Heading</Label>
                      <Input
                        id="bookingFormTitle"
                        value={bookingFormTitle}
                        onChange={(e) => setBookingFormTitle(e.target.value)}
                        className="bg-card"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bookingFormButton">Enquiry Form Button</Label>
                      <Input
                        id="bookingFormButton"
                        value={bookingFormButton}
                        onChange={(e) => setBookingFormButton(e.target.value)}
                        className="bg-card"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="bookingFormDescription">Enquiry Form Description</Label>
                      <Textarea
                        id="bookingFormDescription"
                        value={bookingFormDescription}
                        onChange={(e) => setBookingFormDescription(e.target.value)}
                        className="min-h-[60px] bg-card"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="faqBadge">FAQ Section Badge</Label>
                      <Input
                        id="faqBadge"
                        value={faqBadge}
                        onChange={(e) => setFaqBadge(e.target.value)}
                        className="bg-card"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="faqTitlePrefix">FAQ Heading Prefix</Label>
                      <Input
                        id="faqTitlePrefix"
                        value={faqTitlePrefix}
                        onChange={(e) => setFaqTitlePrefix(e.target.value)}
                        className="bg-card"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="finalCtaTitle">Bottom CTA Heading</Label>
                      <Input
                        id="finalCtaTitle"
                        value={finalCtaTitle}
                        onChange={(e) => setFinalCtaTitle(e.target.value)}
                        className="bg-card"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="finalCtaButton">Bottom CTA Button</Label>
                      <Input
                        id="finalCtaButton"
                        value={finalCtaButton}
                        onChange={(e) => setFinalCtaButton(e.target.value)}
                        className="bg-card"
                      />
                    </div>
                  </div>

                  {/* Frequently Asked Questions */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-border pb-2">
                      <div>
                        <h4 className="font-semibold text-foreground">Service FAQs</h4>
                        <p className="text-xs text-muted-foreground">
                          Frequently asked questions shown near the bottom of this service page.
                        </p>
                      </div>
                      <Button type="button" size="sm" variant="outline" onClick={addFaq} className="gap-1 text-xs">
                        <Plus className="h-3.5 w-3.5" /> Add FAQ
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {faq.map((item, idx) => (
                        <div key={idx} className="p-3.5 rounded-lg border border-border bg-card space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <Input
                              value={item.q}
                              onChange={(e) => updateFaq(idx, "q", e.target.value)}
                              placeholder="Question..."
                              className="font-medium text-xs bg-muted/40"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeFaq(idx)}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                          <Textarea
                            value={item.a}
                            onChange={(e) => updateFaq(idx, "a", e.target.value)}
                            placeholder="Answer..."
                            className="text-xs min-h-[50px] bg-muted/40"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Bottom Actions */}
              <div className="flex gap-2 justify-end pt-4 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAdding(false);
                    setEditingId(null);
                    resetForm();
                  }}
                >
                  <X className="h-4 w-4 mr-1.5" /> Cancel
                </Button>
                <Button type="submit" className="gradient-primary text-primary-foreground font-semibold px-6">
                  <Save className="h-4 w-4 mr-1.5" /> Save Service Page
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Existing Services List */}
        {loading ? (
          <div className="flex items-center justify-center min-h-[200px]">
            <p className="text-muted-foreground">Loading services...</p>
          </div>
        ) : services.length === 0 ? (
          <Card className="p-12 text-center border-dashed border-border bg-card">
            <p className="text-muted-foreground">No services yet. Add your first service block!</p>
          </Card>
        ) : (
          <div className="space-y-4 animate-slide-up">
            {services.filter((svc) => svc._id !== editingId).map((svc) => (
              <Card
                key={svc._id}
                className="border-border bg-card p-6 flex flex-col md:flex-row justify-between gap-4 items-start md:items-center hover:border-primary/40 transition-colors"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs uppercase px-2 py-0.5 rounded-full font-semibold bg-primary/20 text-primary">
                      {svc.isActive ? "Active" : "Hidden"}
                    </span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground">
                      /services/{svc.key}
                    </span>
                  </div>
                  <h4 className="font-semibold text-foreground text-lg">{getText(svc.title)}</h4>
                  <p className="text-muted-foreground text-xs line-clamp-2">
                    {getText(svc.description) || "No description entered."}
                  </p>
                  <div className="flex flex-wrap gap-3 text-[11px] text-muted-foreground pt-1">
                    <span>
                      📊 {Array.isArray(svc.content?.stats) ? svc.content.stats.length : 4} stats
                    </span>
                    <span>
                      🎬 Routine: {Array.isArray(svc.content?.routineVideos) ? svc.content.routineVideos.length : 5}
                    </span>
                    <span>
                      ⭐ Students: {Array.isArray(svc.content?.studentVideos) ? svc.content.studentVideos.length : 4}
                    </span>
                    <span>
                      💬 Reviews: {Array.isArray(svc.content?.testimonialVideos) ? svc.content.testimonialVideos.length : 4}
                    </span>
                    <span>
                      📅 Schedule: {svc.content?.showSchedule === false
                        ? "Hidden"
                        : Array.isArray(svc.content?.classSchedule)
                          ? `${svc.content.classSchedule.length} slots`
                          : "Default"}
                    </span>
                    <span>
                      📍 Steps: {Array.isArray(svc.content?.processSteps) ? svc.content.processSteps.length : 4}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 items-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => startEdit(svc)}
                    className="gap-1.5 text-sky-500 border-sky-500/30 hover:bg-sky-500/10"
                  >
                    <Edit2 className="h-3.5 w-3.5" /> Edit Page Content
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(svc._id)}
                    title="Delete service"
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ServicesCMSPage;
