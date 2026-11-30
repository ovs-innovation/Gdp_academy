import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  ApiSiteSettings,
  ApiEnquiryPopupSettings,
  ApiEnquiryPopupCourse,
  ApiEnquiryPopupStat,
} from "@/lib/api";
import { Plus, Trash2, Save, Sparkles, BookOpen, BarChart3, HelpCircle, CheckCircle2 } from "lucide-react";

type Props = {
  siteSettings: ApiSiteSettings;
  saving: boolean;
  onChange: (next: ApiSiteSettings) => void;
  onSave: () => void;
};

const DEFAULT_COURSES: ApiEnquiryPopupCourse[] = [
  { id: "dance-classes", label: "Dance Classes", icon: "monitor" },
  {
    id: "fitness-sessions",
    label: "Fitness Sessions for PCOD/ PCOS / Thyroid / Post Pregnancy wellness",
    icon: "heart",
  },
  { id: "wedding-choreography", label: "Wedding Choreography", icon: "ring" },
  { id: "personal-classes", label: "Personal classes", icon: "user" },
];

const DEFAULT_STATS: ApiEnquiryPopupStat[] = [
  { icon: "star", value: "5.0", label: "Google Rating" },
  { icon: "users", value: "10,000+", label: "Students" },
  { icon: "globe", value: "15+", label: "Countries" },
  { icon: "ring", value: "300+", label: "Weddings" },
];

const AVAILABLE_ICONS = [
  { value: "monitor", label: "💻 Monitor / Class" },
  { value: "heart", label: "❤️ Heart / Fitness" },
  { value: "ring", label: "💍 Ring / Wedding" },
  { value: "user", label: "👤 User / Personal" },
  { value: "star", label: "⭐ Star / Rating" },
  { value: "users", label: "👥 Users / Students" },
  { value: "globe", label: "🌍 Globe / International" },
  { value: "clock", label: "⏰ Clock / Quick response" },
  { value: "spark", label: "✨ Spark / Special" },
  { value: "play", label: "▶️ Play / Video" },
];

export function EnquiryPopupCMSEditor({
  siteSettings,
  saving,
  onChange,
  onSave,
}: Props) {
  const current: ApiEnquiryPopupSettings = siteSettings.enquiryPopup || {};

  const courses: ApiEnquiryPopupCourse[] =
    current.courses && current.courses.length > 0
      ? current.courses
      : DEFAULT_COURSES;

  const stats: ApiEnquiryPopupStat[] =
    current.stats && current.stats.length > 0
      ? current.stats
      : DEFAULT_STATS;

  const titleLines: string[] =
    current.titleLines && current.titleLines.length === 3
      ? current.titleLines
      : ["Book your", "free trial", "class"];

  const updatePopup = (patch: Partial<ApiEnquiryPopupSettings>) => {
    onChange({
      ...siteSettings,
      enquiryPopup: {
        ...siteSettings.enquiryPopup,
        ...patch,
      },
    });
  };

  const updateTitleLine = (index: number, val: string) => {
    const next = [...titleLines];
    next[index] = val;
    updatePopup({ titleLines: next });
  };

  const updateCourse = (index: number, field: keyof ApiEnquiryPopupCourse, val: string) => {
    const next = [...courses];
    next[index] = { ...next[index], [field]: val };
    if (field === "label" && (!next[index].id || next[index].id.startsWith("course-"))) {
      next[index].id = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    }
    updatePopup({ courses: next });
  };

  const addCourse = () => {
    const newCourse: ApiEnquiryPopupCourse = {
      id: `course-${Date.now()}`,
      label: "New Course",
      icon: "monitor",
    };
    updatePopup({ courses: [...courses, newCourse] });
  };

  const removeCourse = (index: number) => {
    const next = courses.filter((_, i) => i !== index);
    updatePopup({ courses: next });
  };

  const updateStat = (index: number, field: keyof ApiEnquiryPopupStat, val: string) => {
    const next = [...stats];
    next[index] = { ...next[index], [field]: val };
    updatePopup({ stats: next });
  };

  const addStat = () => {
    const newStat: ApiEnquiryPopupStat = {
      icon: "star",
      value: "100+",
      label: "Happy Dancers",
    };
    updatePopup({ stats: [...stats, newStat] });
  };

  const removeStat = (index: number) => {
    const next = stats.filter((_, i) => i !== index);
    updatePopup({ stats: next });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Enquiry & Free Trial Popup Form Editor
            </h2>
            <p className="text-xs text-muted-foreground">
              Customize all headings, courses, trust badges, button texts, and success messages displayed in the popup.
            </p>
          </div>
        </div>

        <Button
          onClick={onSave}
          disabled={saving}
          className="gap-2 px-5 font-semibold gradient-primary text-primary-foreground hover:opacity-90 shadow-md"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving Changes..." : "Save Popup Content"}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column: Headings & Copy */}
        <div className="space-y-6">
          {/* Header Banner Section */}
          <Card className="space-y-4 border-border bg-card p-6">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Sparkles className="h-4 w-4 text-primary" />
              <h3 className="font-semibold text-foreground">Header & Aside Banner</h3>
            </div>

            <div className="space-y-2">
              <Label htmlFor="popup-eyebrow">Eyebrow Tagline</Label>
              <Input
                id="popup-eyebrow"
                value={current.eyebrow ?? "Let's start your dance journey"}
                onChange={(e) => updatePopup({ eyebrow: e.target.value })}
                placeholder="Let's start your dance journey"
                className="bg-muted/50"
              />
              <p className="text-[11px] text-muted-foreground">Small uppercase badge shown at the top of the modal banner.</p>
            </div>

            <div className="space-y-2">
              <Label>Main 3-Line Title</Label>
              <div className="grid grid-cols-3 gap-2">
                <Input
                  value={titleLines[0] ?? "Book your"}
                  onChange={(e) => updateTitleLine(0, e.target.value)}
                  placeholder="Book your"
                  className="bg-muted/50"
                />
                <Input
                  value={titleLines[1] ?? "free trial"}
                  onChange={(e) => updateTitleLine(1, e.target.value)}
                  placeholder="free trial"
                  className="bg-muted/50"
                />
                <Input
                  value={titleLines[2] ?? "class"}
                  onChange={(e) => updateTitleLine(2, e.target.value)}
                  placeholder="class"
                  className="bg-muted/50"
                />
              </div>
              <p className="text-[11px] text-muted-foreground">Appears as e.g. "Book your / free trial / class" with the 3rd line highlighted.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="popup-blurb">Intro Description (Blurb)</Label>
              <Textarea
                id="popup-blurb"
                rows={3}
                value={
                  current.blurb ??
                  "Fill this quick form and our team will contact you shortly to schedule your free trial class."
                }
                onChange={(e) => updatePopup({ blurb: e.target.value })}
                placeholder="Fill this quick form and our team will contact you shortly..."
                className="bg-muted/50"
              />
            </div>
          </Card>

          {/* Form Header & Action Buttons */}
          <Card className="space-y-4 border-border bg-card p-6">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <HelpCircle className="h-4 w-4 text-primary" />
              <h3 className="font-semibold text-foreground">Form Welcomes & Button Labels</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="popup-welcome-title">Welcome Prefix</Label>
                <Input
                  id="popup-welcome-title"
                  value={current.welcomeTitle ?? "Welcome to"}
                  onChange={(e) => updatePopup({ welcomeTitle: e.target.value })}
                  placeholder="Welcome to"
                  className="bg-muted/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="popup-welcome-highlight">Brand Name / Highlight</Label>
                <Input
                  id="popup-welcome-highlight"
                  value={current.welcomeHighlight ?? "Garima Dance Productions"}
                  onChange={(e) => updatePopup({ welcomeHighlight: e.target.value })}
                  placeholder="Garima Dance Productions"
                  className="bg-muted/50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="popup-submit-btn">Submit Button Text</Label>
              <Input
                id="popup-submit-btn"
                value={current.buttonText ?? "Book My Free Trial"}
                onChange={(e) => updatePopup({ buttonText: e.target.value })}
                placeholder="Book My Free Trial"
                className="bg-muted/50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="popup-spam-notice">Security / Anti-Spam Notice</Label>
              <Input
                id="popup-spam-notice"
                value={current.spamNotice ?? "Dont worry we will not spam you"}
                onChange={(e) => updatePopup({ spamNotice: e.target.value })}
                placeholder="Dont worry we will not spam you"
                className="bg-muted/50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="popup-wa-btn">WhatsApp Action Button Text</Label>
              <Input
                id="popup-wa-btn"
                value={current.whatsappButtonText ?? "Chat instantly on WhatsApp"}
                onChange={(e) => updatePopup({ whatsappButtonText: e.target.value })}
                placeholder="Chat instantly on WhatsApp"
                className="bg-muted/50"
              />
            </div>
          </Card>

          {/* Success Dialog Copy */}
          <Card className="space-y-4 border-border bg-card p-6">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <h3 className="font-semibold text-foreground">Success State (After Submission)</h3>
            </div>

            <div className="space-y-2">
              <Label htmlFor="popup-success-title">Success Heading</Label>
              <Input
                id="popup-success-title"
                value={current.successTitle ?? "You're booked in."}
                onChange={(e) => updatePopup({ successTitle: e.target.value })}
                placeholder="You're booked in."
                className="bg-muted/50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="popup-success-desc">Success Message Description</Label>
              <Textarea
                id="popup-success-desc"
                rows={2}
                value={current.successText ?? "Our team will reach you on WhatsApp shortly."}
                onChange={(e) => updatePopup({ successText: e.target.value })}
                placeholder="Our team will reach you on WhatsApp shortly."
                className="bg-muted/50"
              />
            </div>
          </Card>
        </div>

        {/* Right Column: Dynamic Courses & Stats */}
        <div className="space-y-6">
          {/* Courses Manager */}
          <Card className="space-y-4 border-border bg-card p-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <h3 className="font-semibold text-foreground">Courses List ({courses.length})</h3>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addCourse}
                className="gap-1.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" /> Add Course
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              These course options appear in the popup grid. Clicking any course triggers the Online / Offline learning mode selector.
            </p>

            <div className="space-y-3">
              {courses.map((course, idx) => (
                <div
                  key={course.id || idx}
                  className="rounded-lg border border-border bg-muted/30 p-3.5 space-y-2.5 transition hover:border-border/80"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-muted-foreground">
                      Course #{idx + 1}
                    </span>
                    {courses.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeCourse(idx)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px] text-muted-foreground">Course Title</Label>
                    <Input
                      value={course.label}
                      onChange={(e) => updateCourse(idx, "label", e.target.value)}
                      placeholder="e.g. Kathak Classical Dance"
                      className="bg-background text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[11px] text-muted-foreground">Course ID / Slug</Label>
                      <Input
                        value={course.id}
                        onChange={(e) => updateCourse(idx, "id", e.target.value)}
                        placeholder="dance-classes"
                        className="bg-background font-mono text-[11px]"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px] text-muted-foreground">Icon</Label>
                      <Select
                        value={course.icon || "monitor"}
                        onValueChange={(val) => updateCourse(idx, "icon", val)}
                      >
                        <SelectTrigger className="bg-background text-xs">
                          <SelectValue placeholder="Select Icon" />
                        </SelectTrigger>
                        <SelectContent>
                          {AVAILABLE_ICONS.map((ic) => (
                            <SelectItem key={ic.value} value={ic.value} className="text-xs">
                              {ic.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Trust Badges / Stats Manager */}
          <Card className="space-y-4 border-border bg-card p-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary" />
                <h3 className="font-semibold text-foreground">Trust Badges & Stats ({stats.length})</h3>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addStat}
                className="gap-1.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" /> Add Badge
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              Social proof badges displayed on desktop and in the mobile pill strip.
            </p>

            <div className="space-y-3">
              {stats.map((stat, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-border bg-muted/30 p-3 space-y-2.5 transition hover:border-border/80"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-muted-foreground">
                      Stat #{idx + 1}
                    </span>
                    {stats.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeStat(idx)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[11px] text-muted-foreground">Value</Label>
                      <Input
                        value={stat.value}
                        onChange={(e) => updateStat(idx, "value", e.target.value)}
                        placeholder="10,000+"
                        className="bg-background text-xs font-bold"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px] text-muted-foreground">Label</Label>
                      <Input
                        value={stat.label}
                        onChange={(e) => updateStat(idx, "label", e.target.value)}
                        placeholder="Students"
                        className="bg-background text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px] text-muted-foreground">Icon</Label>
                      <Select
                        value={stat.icon || "star"}
                        onValueChange={(val) => updateStat(idx, "icon", val)}
                      >
                        <SelectTrigger className="bg-background text-xs">
                          <SelectValue placeholder="Icon" />
                        </SelectTrigger>
                        <SelectContent>
                          {AVAILABLE_ICONS.map((ic) => (
                            <SelectItem key={ic.value} value={ic.value} className="text-xs">
                              {ic.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
