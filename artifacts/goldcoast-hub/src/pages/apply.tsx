import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  useSubmitSummitApplication,
  useValidateSponsorCode,
  useGetSiteSettings,
} from "@workspace/api-client-react";
import { useUpload } from "@workspace/object-storage-web";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import {
  CheckCircle2,
  Loader2,
  Plus,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";

const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue",
  "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT",
  "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi",
  "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo",
  "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
];

const EDUCATION_LEVELS = [
  "No formal education",
  "Primary school",
  "Secondary school (SSCE/WAEC)",
  "OND/NCE",
  "HND",
  "Bachelor's degree",
  "Master's degree or higher",
];

const AREAS_OF_INTEREST = [
  "Software Development",
  "Product Design (UI/UX)",
  "Data & AI",
  "Digital Marketing",
  "Cybersecurity",
  "Hardware & IoT",
  "Tech Entrepreneurship",
];

type Contact = { name: string; relationship: string; phone: string };

function FileField({
  label,
  hint,
  accept,
  value,
  onUploaded,
}: {
  label: string;
  hint: string;
  accept: string;
  value: string;
  onUploaded: (objectPath: string) => void;
}) {
  const { toast } = useToast();
  const { uploadFile, isUploading, progress } = useUpload({
    onSuccess: (r: { objectPath: string }) => onUploaded(r.objectPath),
    onError: (e: Error) =>
      toast({ title: "Upload failed", description: e.message, variant: "destructive" }),
  });

  return (
    <div className="space-y-1.5">
      <Label>{label} *</Label>
      <label className="flex items-center gap-3 border border-dashed border-border rounded-lg p-4 cursor-pointer hover:bg-muted/40 transition-colors">
        {isUploading ? (
          <Loader2 className="w-5 h-5 animate-spin text-primary shrink-0" />
        ) : value ? (
          <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
        ) : (
          <Upload className="w-5 h-5 text-muted-foreground shrink-0" />
        )}
        <div className="text-sm">
          <p className="font-medium">
            {isUploading
              ? `Uploading… ${Math.round(progress)}%`
              : value
                ? "Uploaded — tap to replace"
                : "Tap to upload"}
          </p>
          <p className="text-xs text-muted-foreground">{hint}</p>
        </div>
        <input
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void uploadFile(file);
            e.target.value = "";
          }}
        />
      </label>
    </div>
  );
}

export default function Apply() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const submitMutation = useSubmitSummitApplication();
  const validateCode = useValidateSponsorCode();
  const { data: settings } = useGetSiteSettings();
  const summitName = settings?.summit_callout_title ?? "Niger Delta Next Summit 2026";
  const summitTheme = settings?.summit_callout_desc ?? "Theme: AI & Digital Skills";

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    state: "",
    deliveryAddress: "",
    age: "",
    gender: "",
    educationLevel: "",
    techExposure: "",
    portraitPath: "",
    bio: "",
    cvPath: "",
    areaOfInterest: "",
    bankName: "",
    bankAccountName: "",
    bankAccountNumber: "",
    medicalCondition: "",
    allergies: "",
    sponsorshipType: "",
    sponsorCode: "",
    howDidYouHear: "",
    acceptedTerms: false,
  });
  const [contacts, setContacts] = useState<Contact[]>([
    { name: "", relationship: "", phone: "" },
    { name: "", relationship: "", phone: "" },
  ]);
  const [codeStatus, setCodeStatus] = useState<{
    valid: boolean;
    sponsorName: string | null;
    message: string | null;
  } | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const set = (key: string, value: string | boolean) =>
    setForm((f) => ({ ...f, [key]: value }));

  const checkCode = (code: string) => {
    set("sponsorCode", code);
    setCodeStatus(null);
    if (code.trim().length < 4) return;
    validateCode.mutate(
      { data: { code: code.trim() } },
      {
        onSuccess: (r) =>
          setCodeStatus({
            valid: r.valid,
            sponsorName: r.sponsorName ?? null,
            message: r.message ?? null,
          }),
      },
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.acceptedTerms) {
      toast({
        title: "Terms & Conditions",
        description: "You must accept the Terms & Conditions to apply.",
        variant: "destructive",
      });
      return;
    }
    if (!form.portraitPath || !form.cvPath) {
      toast({
        title: "Missing uploads",
        description: "Please upload your portrait photo and CV.",
        variant: "destructive",
      });
      return;
    }
    if (form.sponsorshipType === "sponsored" && !codeStatus?.valid) {
      toast({
        title: "Sponsor code",
        description: "Please enter a valid sponsor code.",
        variant: "destructive",
      });
      return;
    }
    const filledContacts = contacts.filter(
      (c) => c.name.trim() && c.relationship.trim() && c.phone.trim(),
    );
    if (filledContacts.length < 2) {
      toast({
        title: "Emergency contacts",
        description: "Please provide at least 2 complete emergency contacts.",
        variant: "destructive",
      });
      return;
    }
    submitMutation.mutate(
      {
        data: {
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          password: form.password,
          state: form.state,
          deliveryAddress: form.deliveryAddress,
          age: Number(form.age),
          gender: form.gender as "male" | "female" | "other",
          educationLevel: form.educationLevel,
          techExposure: form.techExposure as
            | "none"
            | "beginner"
            | "intermediate"
            | "advanced",
          portraitPath: form.portraitPath,
          bio: form.bio,
          cvPath: form.cvPath,
          areaOfInterest: form.areaOfInterest,
          bankName: form.bankName,
          bankAccountName: form.bankAccountName,
          bankAccountNumber: form.bankAccountNumber,
          emergencyContacts: filledContacts,
          medicalCondition: form.medicalCondition || "None",
          allergies: form.allergies || "None",
          sponsorshipType: form.sponsorshipType as
            | "sponsored"
            | "self_sponsored",
          ...(form.sponsorshipType === "sponsored"
            ? { sponsorCode: form.sponsorCode.trim() }
            : {}),
          ...(form.howDidYouHear ? { howDidYouHear: form.howDidYouHear } : {}),
          acceptedTerms: form.acceptedTerms,
        },
      },
      {
        onSuccess: () => setSubmitted(true),
        onError: (err: unknown) => {
          const message =
            (err as { response?: { data?: { message?: string } } })?.response
              ?.data?.message ??
            (err as { message?: string })?.message ??
            "Something went wrong. Please review the form and try again.";
          toast({
            title: "Could not submit application",
            description: message,
            variant: "destructive",
          });
        },
      },
    );
  };

  if (submitted) {
    return (
      <div className="py-32 px-4 flex flex-col items-center text-center gap-5">
        <div className="rounded-full bg-green-100 text-green-700 p-4">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h1 className="text-3xl font-serif font-bold">Application Received!</h1>
        <p className="text-muted-foreground max-w-md">
          Your Summit application is now pending review. An applicant account
          has been created with your email — you're signed in and can track
          your status any time.
        </p>
        <Button size="lg" onClick={() => setLocation("/application-status")}>
          View my application status
        </Button>
      </div>
    );
  }

  const sectionCls =
    "bg-card border border-border/60 rounded-2xl p-5 sm:p-8 space-y-5";
  const sectionTitle = (n: string, t: string) => (
    <div className="flex items-center gap-3 pb-1">
      <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center shrink-0">
        {n}
      </span>
      <h2 className="text-lg font-serif font-bold">{t}</h2>
    </div>
  );

  return (
    <div className="w-full bg-muted/20">
      <section className="bg-primary text-primary-foreground pt-20 pb-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider bg-accent text-accent-foreground px-2 py-1 rounded">
            {summitName}
          </span>
          <h1 className="text-3xl md:text-4xl font-serif font-bold mt-3">
            Apply for the Summit
          </h1>
          <p className="text-primary-foreground/80 mt-2">
            {summitTheme}. A 30-day tech learning journey. Fill in every
            section carefully — your details are used for review, logistics,
            and stipends.
          </p>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="container mx-auto px-4 max-w-2xl py-10 space-y-6">
        {/* Personal details */}
        <div className={sectionCls}>
          {sectionTitle("1", "Personal Details")}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="firstName">First name *</Label>
              <Input id="firstName" required value={form.firstName} onChange={(e) => set("firstName", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lastName">Last name *</Label>
              <Input id="lastName" required value={form.lastName} onChange={(e) => set("lastName", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email *</Label>
              <Input id="email" type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone number *</Label>
              <Input id="phone" type="tel" required minLength={5} value={form.phone} onChange={(e) => set("phone", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Choose a password *</Label>
              <Input id="password" type="password" required minLength={8} value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="Min. 8 characters" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="age">Age *</Label>
              <Input id="age" type="number" min={10} max={100} required value={form.age} onChange={(e) => set("age", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Gender *</Label>
              <Select required value={form.gender} onValueChange={(v) => set("gender", v)}>
                <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>State of residence *</Label>
              <Select required value={form.state} onValueChange={(v) => set("state", v)}>
                <SelectTrigger><SelectValue placeholder="Select state" /></SelectTrigger>
                <SelectContent>
                  {NIGERIAN_STATES.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="deliveryAddress">Delivery address *</Label>
            <Textarea id="deliveryAddress" required value={form.deliveryAddress} onChange={(e) => set("deliveryAddress", e.target.value)} placeholder="Full address where programme materials can be delivered" />
          </div>
        </div>

        {/* Background */}
        <div className={sectionCls}>
          {sectionTitle("2", "Background & Interest")}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Education level *</Label>
              <Select required value={form.educationLevel} onValueChange={(v) => set("educationLevel", v)}>
                <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                <SelectContent>
                  {EDUCATION_LEVELS.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Exposure to technology *</Label>
              <Select required value={form.techExposure} onValueChange={(v) => set("techExposure", v)}>
                <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Area of interest *</Label>
              <Select required value={form.areaOfInterest} onValueChange={(v) => set("areaOfInterest", v)}>
                <SelectTrigger><SelectValue placeholder="What do you want to learn?" /></SelectTrigger>
                <SelectContent>
                  {AREAS_OF_INTEREST.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bio">Short bio *</Label>
            <Textarea id="bio" required value={form.bio} onChange={(e) => set("bio", e.target.value)} placeholder="Tell us about yourself, your goals, and why you want to join the Summit" rows={4} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FileField
              label="Portrait photo"
              hint="JPEG, PNG or WebP — max 5MB"
              accept="image/jpeg,image/png,image/webp"
              value={form.portraitPath}
              onUploaded={(p) => set("portraitPath", p)}
            />
            <FileField
              label="CV / Résumé"
              hint="PDF, DOC or DOCX — max 10MB"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              value={form.cvPath}
              onUploaded={(p) => set("cvPath", p)}
            />
          </div>
        </div>

        {/* Bank details */}
        <div className={sectionCls}>
          {sectionTitle("3", "Bank Details (for stipends)")}
          <p className="text-sm text-muted-foreground -mt-2 mb-4">
            Weekly data stipends are paid to <span className="font-medium text-foreground">sponsored applicants only</span>. Self-sponsored applicants are not eligible for stipends, but we still collect these details in case your sponsorship status changes.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="bankName">Bank name *</Label>
              <Input id="bankName" required value={form.bankName} onChange={(e) => set("bankName", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bankAccountName">Account name *</Label>
              <Input id="bankAccountName" required value={form.bankAccountName} onChange={(e) => set("bankAccountName", e.target.value)} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="bankAccountNumber">Account number *</Label>
              <Input id="bankAccountNumber" required minLength={6} inputMode="numeric" value={form.bankAccountNumber} onChange={(e) => set("bankAccountNumber", e.target.value)} />
            </div>
          </div>
        </div>

        {/* Emergency contacts */}
        <div className={sectionCls}>
          {sectionTitle("4", "Emergency Contacts (at least 2)")}
          {contacts.map((c, i) => (
            <div key={i} className="border border-border/50 rounded-lg p-4 space-y-3 relative">
              <p className="text-sm font-medium text-muted-foreground">Contact {i + 1}</p>
              {contacts.length > 2 && (
                <button
                  type="button"
                  aria-label="Remove contact"
                  className="absolute top-3 right-3 text-muted-foreground hover:text-destructive"
                  onClick={() => setContacts(contacts.filter((_, j) => j !== i))}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input required placeholder="Full name" value={c.name} onChange={(e) => setContacts(contacts.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                <Input required placeholder="Relationship" value={c.relationship} onChange={(e) => setContacts(contacts.map((x, j) => (j === i ? { ...x, relationship: e.target.value } : x)))} />
                <Input required type="tel" minLength={5} placeholder="Phone" value={c.phone} onChange={(e) => setContacts(contacts.map((x, j) => (j === i ? { ...x, phone: e.target.value } : x)))} />
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => setContacts([...contacts, { name: "", relationship: "", phone: "" }])}>
            <Plus className="w-4 h-4 mr-1" /> Add another contact
          </Button>
        </div>

        {/* Medical */}
        <div className={sectionCls}>
          {sectionTitle("5", "Medical Information")}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="medicalCondition">Medical condition(s)</Label>
              <Input id="medicalCondition" placeholder="None" value={form.medicalCondition} onChange={(e) => set("medicalCondition", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="allergies">Allergies</Label>
              <Input id="allergies" placeholder="None" value={form.allergies} onChange={(e) => set("allergies", e.target.value)} />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Used only to plan for your welfare and emergency response during
            in-person activities.
          </p>
        </div>

        {/* Sponsorship */}
        <div className={sectionCls}>
          {sectionTitle("6", "Sponsorship")}
          <RadioGroup
            value={form.sponsorshipType}
            onValueChange={(v) => {
              set("sponsorshipType", v);
              if (v !== "sponsored") {
                set("sponsorCode", "");
                setCodeStatus(null);
              }
            }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <label className={`border rounded-lg p-4 cursor-pointer flex items-start gap-3 ${form.sponsorshipType === "sponsored" ? "border-primary bg-primary/5" : "border-border"}`}>
              <RadioGroupItem value="sponsored" className="mt-0.5" />
              <div>
                <p className="font-medium">Sponsored</p>
                <p className="text-xs text-muted-foreground">I have a sponsor code from a partner organisation</p>
              </div>
            </label>
            <label className={`border rounded-lg p-4 cursor-pointer flex items-start gap-3 ${form.sponsorshipType === "self_sponsored" ? "border-primary bg-primary/5" : "border-border"}`}>
              <RadioGroupItem value="self_sponsored" className="mt-0.5" />
              <div>
                <p className="font-medium">Self-Sponsored</p>
                <p className="text-xs text-muted-foreground">I am covering my own participation</p>
              </div>
            </label>
          </RadioGroup>
          {form.sponsorshipType === "" && (
            <p className="text-xs text-muted-foreground">Select a sponsorship type *</p>
          )}
          {form.sponsorshipType === "sponsored" && (
            <div className="space-y-1.5">
              <Label htmlFor="sponsorCode">Sponsor code *</Label>
              <Input
                id="sponsorCode"
                required
                value={form.sponsorCode}
                onChange={(e) => checkCode(e.target.value)}
                placeholder="e.g. GDF-1A2B3C4D"
                className="font-mono uppercase"
              />
              {validateCode.isPending && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" /> Checking code…
                </p>
              )}
              {codeStatus && codeStatus.valid && (
                <p className="text-sm text-green-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Sponsored by{" "}
                  <span className="font-semibold">{codeStatus.sponsorName}</span>
                </p>
              )}
              {codeStatus && !codeStatus.valid && (
                <p className="text-sm text-destructive flex items-center gap-1.5">
                  <XCircle className="w-4 h-4" /> {codeStatus.message}
                </p>
              )}
            </div>
          )}
        </div>

        {/* How did you hear + terms + submit */}
        <div className={sectionCls}>
          {sectionTitle("7", "Final Step")}
          <div className="space-y-1.5">
            <Label>How did you hear about the Summit? (optional)</Label>
            <Select value={form.howDidYouHear} onValueChange={(v) => set("howDidYouHear", v)}>
              <SelectTrigger><SelectValue placeholder="Select an option" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="social_media">Social media</SelectItem>
                <SelectItem value="friend_family">Friend or family</SelectItem>
                <SelectItem value="school">School / university</SelectItem>
                <SelectItem value="community">Community organisation</SelectItem>
                <SelectItem value="radio_tv">Radio / TV</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <label className="flex items-start gap-3 bg-muted/40 border border-border/50 rounded-lg p-4 cursor-pointer">
            <Checkbox
              checked={form.acceptedTerms}
              onCheckedChange={(v) => set("acceptedTerms", v === true)}
              className="mt-0.5"
            />
            <span className="text-sm">
              I have read and agree to the Summit{" "}
              <Link href="/terms" className="text-primary underline font-medium" target="_blank">
                Terms & Conditions
              </Link>
              , including truthful disclosure, the code of conduct, safety
              protocols, and dispute resolution. *
            </span>
          </label>

          <Button
            type="submit"
            size="lg"
            className="w-full h-14 text-lg"
            disabled={submitMutation.isPending || !form.acceptedTerms}
          >
            {submitMutation.isPending ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Submitting…
              </>
            ) : (
              "Submit Application"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
