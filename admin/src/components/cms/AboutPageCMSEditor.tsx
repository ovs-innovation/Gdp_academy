import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CMSSection } from "@/components/cms/CMSSection";
import { MediaUrlField } from "@/components/cms/MediaUrlField";
import { ChevronDown, ChevronUp, Zap } from "lucide-react";

type Content = Record<string, unknown>;
type ContentRow = Record<string, string>;

type Props = {
  content: Content;
  onChange: (field: string, value: unknown) => void;
};

const ABOUT_SECTIONS = [
  { id: "cms-about-hero", label: "Hero", icon: "🎯" },
  { id: "cms-about-manifesto", label: "Manifesto & Stats", icon: "✍️" },
  { id: "cms-about-story", label: "Founder Story", icon: "📖" },
  { id: "cms-about-craft", label: "Our Craft", icon: "💃" },
  { id: "cms-about-mentors", label: "Mentors", icon: "👥" },
  { id: "cms-about-tour", label: "Studio Tour", icon: "📸" },
  { id: "cms-about-cta", label: "Closing CTA", icon: "🚀" },
];

const photo = (id: string, width: number, height: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&h=${height}&q=85`;

const DEFAULT_STATS: ContentRow[] = [
  { number: "5,000+", label: "Students" },
  { number: "15+", label: "Production shows" },
  { number: "All age groups", label: "A place to begin" },
  { number: "Classical to commercial", label: "Every style, every story" },
];

const DEFAULT_CHAPTERS: ContentRow[] = [
  {
    number: "01",
    title: "The Origin",
    text: "GDP began with a simple belief: dance belongs to everyone. What started as a way to share movement has grown into a welcoming studio where people of all ages can learn, create, and find their confidence.",
  },
  {
    number: "02",
    title: "Honouring roots, making room for what’s next",
    text: "We hold space for the forms and traditions that came before us, while staying curious about the sounds and styles shaping dance today. The best of both worlds can share the same floor.",
  },
  {
    number: "03",
    title: "The production vision",
    text: "A class can become a performance, a rehearsal can become a film, and a group of dancers can become a cast. We bring the work to life on stage and on camera, together.",
  },
];

const DEFAULT_CRAFT: ContentRow[] = [
  {
    title: "Choreography & Style",
    description: "From the first count to the final formation, build a style that feels like yours. Rooted in technique, alive with personality.",
    image: photo("photo-1508700115892-45ecd05ae2ad", 720, 1280),
    alt: "Dancer moving across a dark stage",
  },
  {
    title: "Stage Presence",
    description: "Learn to hold a room with intention, expression, and the confidence to take your place in the spotlight.",
    image: photo("photo-1504609813442-a8924e83f76e", 720, 1280),
    alt: "Performers dancing together under stage lights",
  },
  {
    title: "Dynamic Groove",
    description: "Find the beat beneath the beat. Explore musicality, control, and the joy of moving with the whole track.",
    image: photo("photo-1547153760-18fc86324498", 720, 1280),
    alt: "Dancer caught mid-movement",
  },
  {
    title: "Live Productions",
    description: "Take your practice beyond the studio with rehearsals, productions, and real moments in front of an audience.",
    image: photo("photo-1501386761578-eac5c94b800a", 720, 1280),
    alt: "Live performance with a crowd and stage lighting",
  },
];

const DEFAULT_MENTORS: ContentRow[] = [
  {
    name: "Garima",
    specialty: "Founder & Artistic Director",
    image: photo("photo-1534528741775-53994a69daeb", 900, 1200),
    alt: "Portrait placeholder representing Garima",
  },
  {
    name: "GDP Faculty",
    specialty: "Bollywood & Contemporary",
    image: photo("photo-1500648767791-00dcc994a43e", 900, 1200),
    alt: "Portrait placeholder for a GDP dance mentor",
  },
  {
    name: "Guest Choreographers",
    specialty: "Hip-Hop & Commercial",
    image: photo("photo-1531123897727-8f129e1688ce", 900, 1200),
    alt: "Portrait placeholder for a guest dance mentor",
  },
];

const DEFAULT_STUDIO_IMAGES: ContentRow[] = [
  {
    image: photo("photo-1508700115892-45ecd05ae2ad", 1500, 900),
    alt: "Dancers rehearsing together in the studio",
    caption: "Sprung wooden floors, made for the long run.",
  },
  {
    image: photo("photo-1518611012118-696072aa579a", 900, 1200),
    alt: "A dancer practising a movement sequence",
    caption: "Acoustic sound, tuned for every count.",
  },
  {
    image: photo("photo-1492684223066-81342ee5ff30", 900, 1200),
    alt: "A camera and lights set up for a dance shoot",
    caption: "In-house reel production, from rehearsal to final cut.",
  },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringRecord(value: unknown): ContentRow {
  if (!isRecord(value)) return {};
  return Object.entries(value).reduce<ContentRow>((result, [key, item]) => {
    if (typeof item === "string") result[key] = item;
    return result;
  }, {});
}

export function AboutPageCMSEditor({ content, onChange }: Props) {
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({ "cms-about-hero": true });

  const toggleSection = (id: string, open: boolean) => {
    setOpenMap((previous) => ({ ...previous, [id]: open }));
  };

  const jumpToSection = (id: string) => {
    setOpenMap((previous) => ({ ...previous, [id]: true }));
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const updateRows = (
    field: string,
    index: number,
    key: string,
    value: string,
    defaults: ContentRow[],
  ) => {
    const existing = Array.isArray(content[field]) ? content[field] : [];
    const rows = defaults.map((fallback, rowIndex) => ({
      ...fallback,
      ...stringRecord(existing[rowIndex]),
    }));
    rows[index] = { ...rows[index], [key]: value };
    onChange(field, rows);
  };

  const textValue = (field: string, fallback: string) =>
    typeof content[field] === "string" && content[field].trim()
      ? content[field] as string
      : fallback;

  const textInput = (label: string, field: string, fallback: string) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        value={textValue(field, fallback)}
        onChange={(event) => onChange(field, event.target.value)}
        className="bg-muted/50"
      />
    </div>
  );

  const textArea = (label: string, field: string, fallback: string, rows = 3) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Textarea
        value={textValue(field, fallback)}
        onChange={(event) => onChange(field, event.target.value)}
        className="bg-muted/50"
        rows={rows}
      />
    </div>
  );

  const mediaField = (label: string, field: string, fallback: string, mediaType: "image" | "video" = "image") => (
    <MediaUrlField
      label={label}
      websiteLocation={`/about → ${label.toLowerCase()}`}
      value={textValue(field, fallback)}
      onChange={(url) => onChange(field, url)}
      mediaType={mediaType}
      uploadFolder="about-page"
    />
  );

  const rowValue = (field: string, index: number, key: string, fallback: string) => {
    const rows = content[field];
    const row = Array.isArray(rows) ? rows[index] : undefined;
    return isRecord(row) && typeof row[key] === "string" && row[key].trim()
      ? row[key] as string
      : fallback;
  };

  return (
    <div className="space-y-4">
      <div className="sticky top-20 z-10 space-y-2 rounded-xl border border-border bg-card/95 p-3 shadow-xs backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Zap className="h-3.5 w-3.5 text-primary" />
            Jump directly to section:
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setOpenMap(Object.fromEntries(ABOUT_SECTIONS.map(({ id }) => [id, true])))}
              className="h-7 px-2.5 text-[11px] font-medium text-muted-foreground hover:text-foreground"
            >
              <ChevronDown className="mr-1 h-3.5 w-3.5" /> Expand All
            </Button>
            <span className="text-border">|</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setOpenMap({})}
              className="h-7 px-2.5 text-[11px] font-medium text-muted-foreground hover:text-foreground"
            >
              <ChevronUp className="mr-1 h-3.5 w-3.5" /> Collapse All
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {ABOUT_SECTIONS.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => jumpToSection(section.id)}
              className="inline-flex cursor-pointer select-none items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-1 text-[11px] font-medium text-muted-foreground transition hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
            >
              <span>{section.icon}</span>
              <span>{section.label}</span>
            </button>
          ))}
        </div>
      </div>

      <CMSSection
        id="cms-about-hero"
        title="Hero: heading, background & showreel"
        description="Edit the hero copy and replace its stage background and showreel video."
        websiteLocation="/about → hero"
        isOpen={openMap["cms-about-hero"] ?? false}
        onToggle={(open) => toggleSection("cms-about-hero", open)}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {textInput("Eyebrow", "heroEyebrow", "GARIMA DANCE PRODUCTIONS · GHAZIABAD")}
          {textInput("First heading line", "heroTitleLine1", "MORE THAN DANCE.")}
          <div className="md:col-span-2">
            {textInput("Second heading line", "heroTitleLine2", "A LIVING STAGE.")}
          </div>
        </div>
        {mediaField("Hero background image", "heroImageUrl", photo("photo-1508700115892-45ecd05ae2ad", 2400, 1600))}
        {mediaField("Showreel video", "heroVideoUrl", "/hero.mp4", "video")}
        {textArea("Showreel button label (one line per row)", "showreelLabel", "Watch\nshowreel", 2)}
      </CMSSection>

      <CMSSection
        id="cms-about-manifesto"
        title="Manifesto & stats"
        description="Edit the scroll-lit statement, its section label, and the four stat-strip entries."
        websiteLocation="/about → manifesto and stats"
        isOpen={openMap["cms-about-manifesto"] ?? false}
        onToggle={(open) => toggleSection("cms-about-manifesto", open)}
      >
        {textInput("Section label", "manifestoEyebrow", "A STUDIO FOR EVERY STORY")}
        {textArea(
          "Manifesto statement",
          "manifestoText",
          "We make space for every kind of dancer. A place to find your rhythm, honour where movement comes from, and bring something of your own to the stage.",
          4,
        )}
        <div className="space-y-3">
          <Label>Stats (value and caption)</Label>
          {DEFAULT_STATS.map((stat, index) => (
            <div className="grid gap-2 md:grid-cols-2" key={index}>
              <Input
                aria-label={`Stat ${index + 1} value`}
                value={rowValue("stats", index, "number", stat.number)}
                onChange={(event) => updateRows("stats", index, "number", event.target.value, DEFAULT_STATS)}
                className="bg-muted/50"
              />
              <Input
                aria-label={`Stat ${index + 1} caption`}
                value={rowValue("stats", index, "label", stat.label)}
                onChange={(event) => updateRows("stats", index, "label", event.target.value, DEFAULT_STATS)}
                className="bg-muted/50"
              />
            </div>
          ))}
        </div>
      </CMSSection>

      <CMSSection
        id="cms-about-story"
        title="Founder story"
        description="Edit the story heading, founder portrait, and each story chapter."
        websiteLocation="/about → founder story"
        isOpen={openMap["cms-about-story"] ?? false}
        onToggle={(open) => toggleSection("cms-about-story", open)}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {textInput("Section label", "storyEyebrow", "THE PEOPLE BEHIND THE MOVEMENT")}
          {textInput("Heading line 1", "storyTitleLine1", "A story still")}
          {textInput("Heading line 2", "storyTitleLine2", "in motion.")}
          {textInput("Founder name", "founderName", "Garima")}
          {textInput("Founder role", "founderRole", "Founder & Artistic Director")}
        </div>
        {mediaField(
          "Founder portrait",
          "founderImageUrl",
          photo("photo-1508214751196-bcfd4ca60f91", 950, 1200),
        )}
        {textInput("Founder image description", "founderImageAlt", "Portrait representing Garima, founder and artistic director")}
        <div className="space-y-3">
          <Label>Story chapters</Label>
          {DEFAULT_CHAPTERS.map((chapter, index) => (
            <div className="space-y-2 rounded-lg border border-border bg-muted/20 p-3" key={chapter.number}>
              <p className="text-xs font-semibold">Chapter {chapter.number}</p>
              <Input
                aria-label={`Chapter ${index + 1} heading`}
                value={rowValue("aboutChapters", index, "title", chapter.title)}
                onChange={(event) => updateRows("aboutChapters", index, "title", event.target.value, DEFAULT_CHAPTERS)}
                className="bg-muted/50"
              />
              <Textarea
                aria-label={`Chapter ${index + 1} text`}
                value={rowValue("aboutChapters", index, "text", chapter.text)}
                onChange={(event) => updateRows("aboutChapters", index, "text", event.target.value, DEFAULT_CHAPTERS)}
                className="bg-muted/50"
                rows={3}
              />
            </div>
          ))}
        </div>
      </CMSSection>

      <CMSSection
        id="cms-about-craft"
        title="Our craft"
        description="Edit the section heading and the four interactive craft rows, including their vertical preview images."
        websiteLocation="/about → our craft"
        isOpen={openMap["cms-about-craft"] ?? false}
        onToggle={(open) => toggleSection("cms-about-craft", open)}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {textInput("Section label", "craftEyebrow", "THE WAY WE MOVE")}
          {textInput("Section heading", "craftTitle", "Our craft.")}
        </div>
        {DEFAULT_CRAFT.map((item, index) => (
          <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-3" key={index}>
            <p className="text-xs font-semibold">Craft item 0{index + 1}</p>
            <div className="grid gap-3 md:grid-cols-2">
              <Input
                aria-label={`Craft item ${index + 1} heading`}
                value={rowValue("craftItems", index, "title", item.title)}
                onChange={(event) => updateRows("craftItems", index, "title", event.target.value, DEFAULT_CRAFT)}
                className="bg-muted/50"
              />
              <Input
                aria-label={`Craft item ${index + 1} image description`}
                value={rowValue("craftItems", index, "alt", item.alt)}
                onChange={(event) => updateRows("craftItems", index, "alt", event.target.value, DEFAULT_CRAFT)}
                className="bg-muted/50"
                placeholder="Image description"
              />
            </div>
            <Textarea
              aria-label={`Craft item ${index + 1} description`}
              value={rowValue("craftItems", index, "description", item.description)}
              onChange={(event) => updateRows("craftItems", index, "description", event.target.value, DEFAULT_CRAFT)}
              className="bg-muted/50"
              rows={2}
            />
            <MediaUrlField
              label={`Craft item 0${index + 1} preview image`}
              websiteLocation={`/about → our craft → item 0${index + 1}`}
              value={rowValue("craftItems", index, "image", item.image)}
              onChange={(url) => updateRows("craftItems", index, "image", url, DEFAULT_CRAFT)}
              mediaType="image"
              uploadFolder="about-page"
            />
          </div>
        ))}
      </CMSSection>

      <CMSSection
        id="cms-about-mentors"
        title="Meet the mentors"
        description="Edit the mentors section heading, names, specialties, and portrait images."
        websiteLocation="/about → mentors"
        isOpen={openMap["cms-about-mentors"] ?? false}
        onToggle={(open) => toggleSection("cms-about-mentors", open)}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {textInput("Section label", "mentorsEyebrow", "MEET THE MENTORS")}
          {textInput("Heading line 1", "mentorsTitleLine1", "Good people.")}
          {textInput("Heading line 2", "mentorsTitleLine2", "Great teachers.")}
        </div>
        {DEFAULT_MENTORS.map((mentor, index) => (
          <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-3" key={index}>
            <p className="text-xs font-semibold">Mentor {index + 1}</p>
            <div className="grid gap-3 md:grid-cols-2">
              <Input
                aria-label={`Mentor ${index + 1} name`}
                value={rowValue("mentors", index, "name", mentor.name)}
                onChange={(event) => updateRows("mentors", index, "name", event.target.value, DEFAULT_MENTORS)}
                className="bg-muted/50"
              />
              <Input
                aria-label={`Mentor ${index + 1} specialty`}
                value={rowValue("mentors", index, "specialty", mentor.specialty)}
                onChange={(event) => updateRows("mentors", index, "specialty", event.target.value, DEFAULT_MENTORS)}
                className="bg-muted/50"
              />
              <Input
                aria-label={`Mentor ${index + 1} image description`}
                value={rowValue("mentors", index, "alt", mentor.alt)}
                onChange={(event) => updateRows("mentors", index, "alt", event.target.value, DEFAULT_MENTORS)}
                className="bg-muted/50 md:col-span-2"
                placeholder="Image description"
              />
            </div>
            <MediaUrlField
              label={`Mentor ${index + 1} portrait`}
              websiteLocation={`/about → mentors → portrait ${index + 1}`}
              value={rowValue("mentors", index, "image", mentor.image)}
              onChange={(url) => updateRows("mentors", index, "image", url, DEFAULT_MENTORS)}
              mediaType="image"
              uploadFolder="about-page"
            />
          </div>
        ))}
      </CMSSection>

      <CMSSection
        id="cms-about-tour"
        title="Inside the studio"
        description="Edit the studio-tour heading, captions, and all three tour photographs."
        websiteLocation="/about → studio tour"
        isOpen={openMap["cms-about-tour"] ?? false}
        onToggle={(open) => toggleSection("cms-about-tour", open)}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {textInput("Section label", "tourEyebrow", "A LITTLE LOOK AROUND")}
          {textInput("Section heading", "tourTitle", "Inside the studio.")}
          {textArea("Supporting text", "tourDescription", "Come as you are.\nThere’s room for you here.", 2)}
        </div>
        {DEFAULT_STUDIO_IMAGES.map((item, index) => (
          <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-3" key={index}>
            <p className="text-xs font-semibold">Studio image {index + 1}</p>
            <Input
              aria-label={`Studio image ${index + 1} caption`}
              value={rowValue("studioImages", index, "caption", item.caption)}
              onChange={(event) => updateRows("studioImages", index, "caption", event.target.value, DEFAULT_STUDIO_IMAGES)}
              className="bg-muted/50"
            />
            <Input
              aria-label={`Studio image ${index + 1} description`}
              value={rowValue("studioImages", index, "alt", item.alt)}
              onChange={(event) => updateRows("studioImages", index, "alt", event.target.value, DEFAULT_STUDIO_IMAGES)}
              className="bg-muted/50"
              placeholder="Image description"
            />
            <MediaUrlField
              label={`Studio tour image ${index + 1}`}
              websiteLocation={`/about → studio tour → image ${index + 1}`}
              value={rowValue("studioImages", index, "image", item.image)}
              onChange={(url) => updateRows("studioImages", index, "image", url, DEFAULT_STUDIO_IMAGES)}
              mediaType="image"
              uploadFolder="about-page"
            />
          </div>
        ))}
      </CMSSection>

      <CMSSection
        id="cms-about-cta"
        title="Closing call to action"
        description="Edit the final heading, button, and studio-location link."
        websiteLocation="/about → closing call to action"
        isOpen={openMap["cms-about-cta"] ?? false}
        onToggle={(open) => toggleSection("cms-about-cta", open)}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {textInput("Section label", "ctaEyebrow", "YOUR NEXT CHAPTER STARTS HERE")}
          {textInput("Heading line 1", "ctaTitleLine1", "STEP INTO")}
          {textInput("Heading line 2", "ctaTitleLine2", "THE STUDIO.")}
          {textInput("Trial button label", "ctaButtonText", "Book a Trial Class")}
          {textInput("Studio link label", "ctaLocationText", "Visit our Ghaziabad studio")}
          {textInput("Studio map URL", "ctaLocationUrl", "https://www.google.com/maps/search/?api=1&query=Garima+Dance+Productions+Ghaziabad")}
        </div>
      </CMSSection>
    </div>
  );
}
