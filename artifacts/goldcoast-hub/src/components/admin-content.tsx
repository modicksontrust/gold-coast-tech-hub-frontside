import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  useGetSiteSettings,
  useUpdateSiteSettings,
  useListProducts,
  useUpdateProduct,
  useListNews,
  useCreateNewsItem,
  useUpdateNewsItem,
  useDeleteNewsItem,
  useListPartners,
  useCreatePartner,
  useUpdatePartner,
  useDeletePartner,
  useListTeam,
  useCreateTeamMember,
  useUpdateTeamMember,
  useDeleteTeamMember,
} from "@workspace/api-client-react";
import { Pencil, Trash2, Plus, Save, X, Globe } from "lucide-react";

/* ─── Site Settings ────────────────────────────────────────────────── */

type SettingField = { key: string; label: string; multiline?: boolean; hint?: string };

const SETTING_GROUPS: { title: string; fields: SettingField[] }[] = [
  {
    title: "Contact Information",
    fields: [
      { key: "contact_email", label: "Email Address" },
      { key: "contact_phone", label: "Phone Number", hint: "Optional" },
      { key: "contact_address", label: "Physical Address" },
      { key: "company_rc_number", label: "CAC Registration Number (RC No.)" },
    ],
  },
  {
    title: "Site Identity",
    fields: [
      { key: "site_name", label: "Organisation Name" },
      { key: "site_tagline", label: "Short Name (header)" },
      { key: "footer_tagline", label: "Footer Tagline", multiline: true },
    ],
  },
  {
    title: "Hero Section",
    fields: [
      { key: "hero_badge", label: "Badge Text (above headline)" },
      { key: "hero_headline_1", label: "Headline Line 1" },
      { key: "hero_headline_2", label: "Headline Line 2 (italic)" },
      { key: "hero_subtext", label: "Hero Description", multiline: true },
      { key: "hero_cta_primary", label: "Primary Button Label" },
      { key: "hero_cta_secondary", label: "Secondary Button Label" },
    ],
  },
  {
    title: "Stats Band",
    fields: [
      { key: "stat_1_value", label: "Stat 1 — Value" },
      { key: "stat_1_label", label: "Stat 1 — Label" },
      { key: "stat_2_value", label: "Stat 2 — Value" },
      { key: "stat_2_label", label: "Stat 2 — Label" },
      { key: "stat_3_value", label: "Stat 3 — Value" },
      { key: "stat_3_label", label: "Stat 3 — Label" },
      { key: "stat_4_value", label: "Stat 4 — Value" },
      { key: "stat_4_label", label: "Stat 4 — Label" },
    ],
  },
  {
    title: "Products Section",
    fields: [
      { key: "products_heading", label: "Section Heading" },
      { key: "products_subtext", label: "Section Description", multiline: true },
    ],
  },
  {
    title: "News Section",
    fields: [
      { key: "news_heading", label: "Section Heading" },
      { key: "news_subtext", label: "Section Description", multiline: true },
    ],
  },
  {
    title: "Summit Callout Card",
    fields: [
      { key: "summit_callout_title", label: "Callout Title" },
      { key: "summit_callout_desc", label: "Callout Description", multiline: true },
      { key: "summit_callout_cta", label: "Button Label" },
    ],
  },
];

export function SiteSettingsEditor() {
  const { data: settings, isLoading } = useGetSiteSettings();
  const updateSettings = useUpdateSiteSettings();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const val = (key: string) => (key in edits ? edits[key] : (settings?.[key] ?? ""));
  const set = (key: string, v: string) => setEdits(p => ({ ...p, [key]: v }));

  const handleSave = async () => {
    if (Object.keys(edits).length === 0) return;
    setSaving(true);
    updateSettings.mutate({ data: edits }, {
      onSuccess: () => {
        toast({ title: "Settings saved" });
        queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
        setEdits({});
      },
      onError: () => toast({ title: "Save failed", variant: "destructive" }),
      onSettled: () => setSaving(false),
    });
  };

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading settings…</div>;

  const dirty = Object.keys(edits).length > 0;

  return (
    <div className="space-y-8">
      {dirty && (
        <div className="flex items-center justify-between bg-accent/10 border border-accent/30 rounded-lg px-4 py-3">
          <p className="text-sm font-medium text-foreground">You have unsaved changes</p>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => setEdits({})}>Discard</Button>
            <Button size="sm" onClick={handleSave} disabled={saving}>
              <Save className="w-4 h-4 mr-2" />{saving ? "Saving…" : "Save All Changes"}
            </Button>
          </div>
        </div>
      )}

      {SETTING_GROUPS.map(group => (
        <div key={group.title} className="bg-card border border-border/60 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border/50 bg-muted/30">
            <h3 className="font-serif font-semibold text-foreground">{group.title}</h3>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {group.fields.map(f => (
              <div key={f.key} className={`space-y-1.5 ${f.multiline ? "sm:col-span-2" : ""}`}>
                <Label htmlFor={f.key}>{f.label}{f.hint && <span className="text-muted-foreground font-normal ml-1">({f.hint})</span>}</Label>
                {f.multiline ? (
                  <Textarea id={f.key} rows={3} value={val(f.key)} onChange={e => set(f.key, e.target.value)} className="resize-y" />
                ) : (
                  <Input id={f.key} value={val(f.key)} onChange={e => set(f.key, e.target.value)} />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {dirty && (
        <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto">
          <Save className="w-4 h-4 mr-2" />{saving ? "Saving…" : "Save All Changes"}
        </Button>
      )}
    </div>
  );
}

/* ─── Products ──────────────────────────────────────────────────────── */

export function ProductsEditor() {
  const { data: products, isLoading } = useListProducts();
  const updateProduct = useUpdateProduct();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState<any>({});

  const startEdit = (p: any) => {
    setEditing(p.id);
    setForm({ name: p.name, tagline: p.tagline, description: p.description, url: p.url, features: p.features.join("\n") });
  };

  const handleSave = (id: number) => {
    const data = { ...form, features: form.features.split("\n").map((s: string) => s.trim()).filter(Boolean) };
    updateProduct.mutate({ id, data }, {
      onSuccess: () => {
        toast({ title: "Product updated" });
        queryClient.invalidateQueries({ queryKey: ["/api/products"] });
        setEditing(null);
      },
      onError: () => toast({ title: "Update failed", variant: "destructive" }),
    });
  };

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading…</div>;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Products can be edited (not created/deleted here — manage the list via the database directly for now).</p>
      {products?.map(p => (
        <div key={p.id} className="bg-card border border-border/60 rounded-xl overflow-hidden">
          {editing === p.id ? (
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5"><Label>Name</Label><Input value={form.name} onChange={e => setForm((f: any) => ({ ...f, name: e.target.value }))} /></div>
                <div className="space-y-1.5"><Label>URL</Label><Input value={form.url} onChange={e => setForm((f: any) => ({ ...f, url: e.target.value }))} /></div>
                <div className="space-y-1.5 sm:col-span-2"><Label>Tagline</Label><Input value={form.tagline} onChange={e => setForm((f: any) => ({ ...f, tagline: e.target.value }))} /></div>
                <div className="space-y-1.5 sm:col-span-2"><Label>Description</Label><Textarea rows={2} value={form.description} onChange={e => setForm((f: any) => ({ ...f, description: e.target.value }))} /></div>
                <div className="space-y-1.5 sm:col-span-2"><Label>Features (one per line)</Label><Textarea rows={4} value={form.features} onChange={e => setForm((f: any) => ({ ...f, features: e.target.value }))} /></div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => handleSave(p.id)}><Save className="w-4 h-4 mr-1" />Save</Button>
                <Button size="sm" variant="ghost" onClick={() => setEditing(null)}><X className="w-4 h-4 mr-1" />Cancel</Button>
              </div>
            </div>
          ) : (
            <div className="p-5 flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-foreground">{p.name}</p>
                <p className="text-sm text-muted-foreground">{p.tagline}</p>
                {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary flex items-center gap-1 mt-1"><Globe className="w-3 h-3" />{p.url}</a>}
              </div>
              <Button size="sm" variant="outline" onClick={() => startEdit(p)}><Pencil className="w-4 h-4 mr-1" />Edit</Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ─── News ──────────────────────────────────────────────────────────── */

const emptyNews = () => ({ type: "in_the_news", title: "", excerpt: "", body: "", eventDate: "", eventLocation: "" });

export function NewsEditor() {
  const { data: news, isLoading } = useListNews({});
  const createNews = useCreateNewsItem();
  const updateNews = useUpdateNewsItem();
  const deleteNews = useDeleteNewsItem();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [form, setForm] = useState<any>(emptyNews());

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["/api/news"] });

  const startNew = () => { setForm(emptyNews()); setEditing("new"); };
  const startEdit = (n: any) => { setEditing(n.id); setForm({ type: n.type, title: n.title, excerpt: n.excerpt, body: n.body, eventDate: n.eventDate ?? "", eventLocation: n.eventLocation ?? "" }); };

  const handleSave = () => {
    const data = { ...form, eventDate: form.eventDate || undefined, eventLocation: form.eventLocation || undefined };
    if (editing === "new") {
      createNews.mutate(data, { onSuccess: () => { toast({ title: "Article created" }); invalidate(); setEditing(null); }, onError: () => toast({ title: "Failed", variant: "destructive" }) });
    } else {
      updateNews.mutate({ id: editing as number, data }, { onSuccess: () => { toast({ title: "Article updated" }); invalidate(); setEditing(null); }, onError: () => toast({ title: "Failed", variant: "destructive" }) });
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("Delete this article?")) return;
    deleteNews.mutate({ id }, { onSuccess: () => { toast({ title: "Deleted" }); invalidate(); }, onError: () => toast({ title: "Failed", variant: "destructive" }) });
  };

  const NewsForm = () => (
    <div className="p-6 space-y-4 bg-card border border-border/60 rounded-xl">
      <h4 className="font-semibold">{editing === "new" ? "New Article" : "Edit Article"}</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Type</Label>
          <Select value={form.type} onValueChange={v => setForm((f: any) => ({ ...f, type: v }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="in_the_news">In the News</SelectItem>
              <SelectItem value="event">Event</SelectItem>
              <SelectItem value="newsletter">Newsletter</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5"><Label>Title</Label><Input value={form.title} onChange={e => setForm((f: any) => ({ ...f, title: e.target.value }))} /></div>
        {form.type === "event" && <>
          <div className="space-y-1.5"><Label>Event Date</Label><Input type="date" value={form.eventDate} onChange={e => setForm((f: any) => ({ ...f, eventDate: e.target.value }))} /></div>
          <div className="space-y-1.5"><Label>Event Location</Label><Input value={form.eventLocation} onChange={e => setForm((f: any) => ({ ...f, eventLocation: e.target.value }))} /></div>
        </>}
        <div className="space-y-1.5 sm:col-span-2"><Label>Excerpt (summary)</Label><Textarea rows={2} value={form.excerpt} onChange={e => setForm((f: any) => ({ ...f, excerpt: e.target.value }))} /></div>
        <div className="space-y-1.5 sm:col-span-2"><Label>Full Body</Label><Textarea rows={6} value={form.body} onChange={e => setForm((f: any) => ({ ...f, body: e.target.value }))} /></div>
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={handleSave}><Save className="w-4 h-4 mr-1" />Save</Button>
        <Button size="sm" variant="ghost" onClick={() => setEditing(null)}><X className="w-4 h-4 mr-1" />Cancel</Button>
      </div>
    </div>
  );

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading…</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={startNew}><Plus className="w-4 h-4 mr-1" />Add Article</Button>
      </div>
      {editing === "new" && <NewsForm />}
      {news?.map(n => editing === n.id ? <NewsForm key={n.id} /> : (
        <div key={n.id} className="bg-card border border-border/60 rounded-xl p-5 flex items-start justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase text-muted-foreground">{n.type.replace(/_/g, " ")}</span>
            <p className="font-semibold text-foreground mt-0.5">{n.title}</p>
            <p className="text-sm text-muted-foreground line-clamp-1">{n.excerpt}</p>
            <p className="text-xs text-muted-foreground mt-1">{new Date(n.publishedAt).toLocaleDateString()}</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button size="sm" variant="outline" onClick={() => startEdit(n)}><Pencil className="w-4 h-4" /></Button>
            <Button size="sm" variant="outline" onClick={() => handleDelete(n.id)} className="text-destructive hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Partners ──────────────────────────────────────────────────────── */

const emptyPartner = () => ({ name: "", description: "", url: "" });

export function PartnersEditor() {
  const { data: partners, isLoading } = useListPartners();
  const createPartner = useCreatePartner();
  const updatePartner = useUpdatePartner();
  const deletePartner = useDeletePartner();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [form, setForm] = useState<any>(emptyPartner());

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["/api/partners"] });
  const startNew = () => { setForm(emptyPartner()); setEditing("new"); };
  const startEdit = (p: any) => { setEditing(p.id); setForm({ name: p.name, description: p.description, url: p.url ?? "" }); };

  const handleSave = () => {
    const data = { ...form, url: form.url || undefined };
    if (editing === "new") {
      createPartner.mutate(data, { onSuccess: () => { toast({ title: "Partner added" }); invalidate(); setEditing(null); }, onError: () => toast({ title: "Failed", variant: "destructive" }) });
    } else {
      updatePartner.mutate({ id: editing as number, data }, { onSuccess: () => { toast({ title: "Partner updated" }); invalidate(); setEditing(null); }, onError: () => toast({ title: "Failed", variant: "destructive" }) });
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("Remove this partner?")) return;
    deletePartner.mutate({ id }, { onSuccess: () => { toast({ title: "Removed" }); invalidate(); }, onError: () => toast({ title: "Failed", variant: "destructive" }) });
  };

  const PartnerForm = () => (
    <div className="p-6 space-y-4 bg-card border border-border/60 rounded-xl">
      <h4 className="font-semibold">{editing === "new" ? "New Partner" : "Edit Partner"}</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5"><Label>Name</Label><Input value={form.name} onChange={e => setForm((f: any) => ({ ...f, name: e.target.value }))} /></div>
        <div className="space-y-1.5"><Label>Website URL</Label><Input value={form.url} onChange={e => setForm((f: any) => ({ ...f, url: e.target.value }))} placeholder="https://…" /></div>
        <div className="space-y-1.5 sm:col-span-2"><Label>Description</Label><Textarea rows={2} value={form.description} onChange={e => setForm((f: any) => ({ ...f, description: e.target.value }))} /></div>
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={handleSave}><Save className="w-4 h-4 mr-1" />Save</Button>
        <Button size="sm" variant="ghost" onClick={() => setEditing(null)}><X className="w-4 h-4 mr-1" />Cancel</Button>
      </div>
    </div>
  );

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading…</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={startNew}><Plus className="w-4 h-4 mr-1" />Add Partner</Button>
      </div>
      {editing === "new" && <PartnerForm />}
      {partners?.map(p => editing === p.id ? <PartnerForm key={p.id} /> : (
        <div key={p.id} className="bg-card border border-border/60 rounded-xl p-5 flex items-start justify-between gap-4">
          <div>
            <p className="font-semibold text-foreground">{p.name}</p>
            <p className="text-sm text-muted-foreground line-clamp-1">{p.description}</p>
            {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary flex items-center gap-1 mt-1"><Globe className="w-3 h-3" />{p.url}</a>}
          </div>
          <div className="flex gap-2 shrink-0">
            <Button size="sm" variant="outline" onClick={() => startEdit(p)}><Pencil className="w-4 h-4" /></Button>
            <Button size="sm" variant="outline" onClick={() => handleDelete(p.id)} className="text-destructive hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Team ──────────────────────────────────────────────────────────── */

const emptyMember = () => ({ name: "", role: "", bio: "", photoUrl: "" });

export function TeamEditor() {
  const { data: team, isLoading } = useListTeam();
  const createMember = useCreateTeamMember();
  const updateMember = useUpdateTeamMember();
  const deleteMember = useDeleteTeamMember();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [form, setForm] = useState<any>(emptyMember());

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["/api/team"] });
  const startNew = () => { setForm(emptyMember()); setEditing("new"); };
  const startEdit = (m: any) => { setEditing(m.id); setForm({ name: m.name, role: m.role, bio: m.bio, photoUrl: m.photoUrl ?? "" }); };

  const handleSave = () => {
    const data = { ...form, photoUrl: form.photoUrl || undefined };
    if (editing === "new") {
      createMember.mutate(data, { onSuccess: () => { toast({ title: "Member added" }); invalidate(); setEditing(null); }, onError: () => toast({ title: "Failed", variant: "destructive" }) });
    } else {
      updateMember.mutate({ id: editing as number, data }, { onSuccess: () => { toast({ title: "Member updated" }); invalidate(); setEditing(null); }, onError: () => toast({ title: "Failed", variant: "destructive" }) });
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("Remove this team member?")) return;
    deleteMember.mutate({ id }, { onSuccess: () => { toast({ title: "Removed" }); invalidate(); }, onError: () => toast({ title: "Failed", variant: "destructive" }) });
  };

  const MemberForm = () => (
    <div className="p-6 space-y-4 bg-card border border-border/60 rounded-xl">
      <h4 className="font-semibold">{editing === "new" ? "New Team Member" : "Edit Team Member"}</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5"><Label>Full Name</Label><Input value={form.name} onChange={e => setForm((f: any) => ({ ...f, name: e.target.value }))} /></div>
        <div className="space-y-1.5"><Label>Role / Title</Label><Input value={form.role} onChange={e => setForm((f: any) => ({ ...f, role: e.target.value }))} /></div>
        <div className="space-y-1.5 sm:col-span-2"><Label>Photo URL (optional)</Label><Input value={form.photoUrl} onChange={e => setForm((f: any) => ({ ...f, photoUrl: e.target.value }))} placeholder="https://…" /></div>
        <div className="space-y-1.5 sm:col-span-2"><Label>Bio</Label><Textarea rows={3} value={form.bio} onChange={e => setForm((f: any) => ({ ...f, bio: e.target.value }))} /></div>
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={handleSave}><Save className="w-4 h-4 mr-1" />Save</Button>
        <Button size="sm" variant="ghost" onClick={() => setEditing(null)}><X className="w-4 h-4 mr-1" />Cancel</Button>
      </div>
    </div>
  );

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading…</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={startNew}><Plus className="w-4 h-4 mr-1" />Add Member</Button>
      </div>
      {editing === "new" && <MemberForm />}
      {team?.map(m => editing === m.id ? <MemberForm key={m.id} /> : (
        <div key={m.id} className="bg-card border border-border/60 rounded-xl p-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            {m.photoUrl ? (
              <img src={m.photoUrl} alt={m.name} className="w-12 h-12 rounded-full object-cover border border-border/50" />
            ) : (
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0">
                {m.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-semibold text-foreground">{m.name}</p>
              <p className="text-sm text-muted-foreground">{m.role}</p>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button size="sm" variant="outline" onClick={() => startEdit(m)}><Pencil className="w-4 h-4" /></Button>
            <Button size="sm" variant="outline" onClick={() => handleDelete(m.id)} className="text-destructive hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Combined Content Management Tab ──────────────────────────────── */

type ContentSection = "settings" | "news" | "products" | "partners" | "team";

export function ContentManagementTab() {
  const [section, setSection] = useState<ContentSection>("settings");

  const sections: { id: ContentSection; label: string }[] = [
    { id: "settings", label: "Site Settings" },
    { id: "news", label: "News & Articles" },
    { id: "products", label: "Products" },
    { id: "partners", label: "Partners" },
    { id: "team", label: "Team Members" },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Sidebar nav */}
      <div className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-visible shrink-0 lg:w-48">
        {sections.map(s => (
          <button
            key={s.id}
            onClick={() => setSection(s.id)}
            className={`px-4 py-2.5 rounded-lg text-sm font-medium text-left whitespace-nowrap transition-colors ${
              section === s.id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {section === "settings" && <SiteSettingsEditor />}
        {section === "news" && <NewsEditor />}
        {section === "products" && <ProductsEditor />}
        {section === "partners" && <PartnersEditor />}
        {section === "team" && <TeamEditor />}
      </div>
    </div>
  );
}
