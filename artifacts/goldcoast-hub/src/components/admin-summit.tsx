import { useState } from "react";
import {
  getGetSummitApplicantQueryKey,
  getListSponsorBatchCodesQueryKey,
  useListSummitApplicants,
  useGetSummitApplicant,
  useUpdateApplicantStatus,
  useAssignApplicantCohort,
  useListCohorts,
  useCreateCohort,
  useUpdateCohort,
  useListSponsorBatches,
  useCreateSponsorBatch,
  useUpdateSponsorBatch,
  useListSponsorBatchCodes,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  AlertTriangle,
  Check,
  Download,
  Eye,
  FileText,
  Loader2,
  Plus,
  X,
} from "lucide-react";

const STATUSES = [
  "pending_review",
  "approved",
  "active",
  "completed",
  "dismissed",
  "rejected",
] as const;
type Status = (typeof STATUSES)[number];

const STATUS_TONE: Record<string, string> = {
  pending_review: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  active: "bg-emerald-100 text-emerald-700",
  completed: "bg-blue-100 text-blue-700",
  dismissed: "bg-red-100 text-red-700",
  rejected: "bg-red-100 text-red-700",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`text-xs px-2 py-1 rounded-full font-medium capitalize whitespace-nowrap ${STATUS_TONE[status] ?? "bg-muted text-muted-foreground"}`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

/* ------------------------------- Applicants ------------------------------ */

export function SummitApplicantsTab() {
  const [q, setQ] = useState("");
  const [state, setState] = useState("all");
  const [status, setStatus] = useState("all");
  const [sponsorBatchId, setSponsorBatchId] = useState("all");
  const [viewId, setViewId] = useState<number | null>(null);

  const { data: batches } = useListSponsorBatches();
  const { data: applicants, isLoading } = useListSummitApplicants({
    q: q || undefined,
    state: state !== "all" ? state : undefined,
    status: status !== "all" ? (status as Status) : undefined,
    sponsorBatchId: sponsorBatchId !== "all" ? Number(sponsorBatchId) : undefined,
  });

  const states = [...new Set((applicants ?? []).map((a) => a.state))].sort();

  const handleExport = () => {
    if (!applicants?.length) return;
    const rows = [
      ["ID", "First Name", "Last Name", "Email", "Phone", "State", "Age", "Gender", "Interest", "Sponsorship", "Sponsor", "Cohort", "Status", "Applied"],
      ...applicants.map((a) => [
        a.id,
        `"${a.firstName}"`,
        `"${a.lastName}"`,
        a.email,
        a.phone,
        a.state,
        a.age,
        a.gender,
        `"${a.areaOfInterest}"`,
        a.sponsorshipType,
        `"${a.sponsorName ?? ""}"`,
        `"${a.cohortName ?? ""}"`,
        a.status,
        new Date(a.createdAt).toLocaleDateString(),
      ]),
    ];
    const csv = "data:text/csv;charset=utf-8," + rows.map((r) => r.join(",")).join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csv));
    link.setAttribute("download", `summit-applicants-${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-card border border-border/60 rounded-2xl overflow-hidden flex flex-col">
      <div className="p-4 border-b border-border/50 bg-muted/30 flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <Input placeholder="Search name, email, phone…" value={q} onChange={(e) => setQ(e.target.value)} className="sm:w-56 bg-background" />
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="sm:w-[160px] bg-background"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s} className="capitalize">{s.replace(/_/g, " ")}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={state} onValueChange={setState}>
            <SelectTrigger className="sm:w-[140px] bg-background"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All states</SelectItem>
              {states.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sponsorBatchId} onValueChange={setSponsorBatchId}>
            <SelectTrigger className="sm:w-[160px] bg-background"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All sponsors</SelectItem>
              {batches?.map((b) => (
                <SelectItem key={b.id} value={String(b.id)}>{b.sponsorName}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" size="sm" onClick={handleExport} className="shrink-0">
          <Download className="w-4 h-4 mr-2" /> Export CSV
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/20 border-b border-border/50">
            <tr>
              <th className="px-4 py-3 font-medium">Applicant</th>
              <th className="px-4 py-3 font-medium">State</th>
              <th className="px-4 py-3 font-medium">Interest</th>
              <th className="px-4 py-3 font-medium">Sponsorship</th>
              <th className="px-4 py-3 font-medium">Cohort</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Review</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {isLoading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">Loading…</td></tr>
            ) : !applicants?.length ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">No applicants found.</td></tr>
            ) : (
              applicants.map((a) => (
                <tr key={a.id} className="hover:bg-muted/10">
                  <td className="px-4 py-3">
                    <p className="font-medium">{a.firstName} {a.lastName}</p>
                    <p className="text-xs text-muted-foreground">{a.email} · {a.phone}</p>
                  </td>
                  <td className="px-4 py-3">{a.state}</td>
                  <td className="px-4 py-3">{a.areaOfInterest}</td>
                  <td className="px-4 py-3">
                    <p className="capitalize">{a.sponsorshipType.replace("_", "-")}</p>
                    {a.sponsorName && <p className="text-xs text-muted-foreground">{a.sponsorName}</p>}
                  </td>
                  <td className="px-4 py-3">{a.cohortName ?? <span className="text-muted-foreground text-xs italic">—</span>}</td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="outline" onClick={() => setViewId(a.id)}>
                      <Eye className="w-4 h-4 mr-1" /> View
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ApplicantReviewDialog id={viewId} onClose={() => setViewId(null)} />
    </div>
  );
}

function Detail({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">{label}</p>
      <p className="font-medium break-words">{value ?? "—"}</p>
    </div>
  );
}

function ApplicantReviewDialog({ id, onClose }: { id: number | null; onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: a, isLoading } = useGetSummitApplicant(id ?? 0, {
    query: { enabled: id != null, queryKey: getGetSummitApplicantQueryKey(id ?? 0) },
  });
  const { data: cohorts } = useListCohorts();
  const updateStatus = useUpdateApplicantStatus();
  const assignCohort = useAssignApplicantCohort();
  const [note, setNote] = useState("");

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/admin/summit/applicants"] });
    queryClient.invalidateQueries({ queryKey: [`/api/admin/summit/applicants/${id}`] });
  };

  const decide = (status: Status) => {
    if (id == null) return;
    updateStatus.mutate(
      { id, data: { status, ...(note.trim() ? { reviewNote: note.trim() } : {}) } },
      {
        onSuccess: () => {
          toast({ title: `Applicant ${status.replace(/_/g, " ")}` });
          invalidate();
        },
      },
    );
  };

  return (
    <Dialog open={id != null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif">Application Review</DialogTitle>
        </DialogHeader>
        {isLoading || !a ? (
          <div className="py-12 text-center text-muted-foreground">Loading…</div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-5 items-start">
              <img
                src={`/api/storage${a.portraitPath}`}
                alt={`${a.firstName} ${a.lastName} portrait`}
                className="w-28 h-28 rounded-xl object-cover border border-border"
              />
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="text-xl font-serif font-bold">{a.firstName} {a.lastName}</h3>
                  <StatusBadge status={a.status} />
                </div>
                <p className="text-sm text-muted-foreground">{a.email} · {a.phone}</p>
                <p className="text-sm">{a.state} · Age {a.age} · <span className="capitalize">{a.gender}</span></p>
                <a
                  href={`/api/storage${a.cvPath}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-primary text-sm font-medium hover:underline mt-1"
                >
                  <FileText className="w-4 h-4 mr-1" /> Open CV
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <Detail label="Education" value={a.educationLevel} />
              <Detail label="Tech exposure" value={a.techExposure} />
              <Detail label="Area of interest" value={a.areaOfInterest} />
              <Detail label="Sponsorship" value={`${a.sponsorshipType.replace("_", "-")}${a.sponsorName ? ` — ${a.sponsorName}` : ""}`} />
              <Detail label="Sponsor code" value={a.sponsorCode} />
              <Detail label="How they heard" value={a.howDidYouHear?.replace(/_/g, " ")} />
              <div className="col-span-2 sm:col-span-3">
                <Detail label="Delivery address" value={a.deliveryAddress} />
              </div>
              <div className="col-span-2 sm:col-span-3">
                <Detail label="Bio" value={a.bio} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-border/50 rounded-lg p-4 space-y-2 text-sm">
                <p className="font-semibold">Bank details</p>
                <Detail label="Bank" value={a.bankName} />
                <Detail label="Account name" value={a.bankAccountName} />
                <Detail label="Account number" value={a.bankAccountNumber} />
              </div>
              <div className="border border-border/50 rounded-lg p-4 space-y-2 text-sm">
                <p className="font-semibold">Medical</p>
                <Detail label="Condition(s)" value={a.medicalCondition} />
                <Detail label="Allergies" value={a.allergies} />
              </div>
            </div>

            <div className="border border-border/50 rounded-lg p-4 text-sm space-y-3">
              <p className="font-semibold">Emergency contacts</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {a.emergencyContacts.map((c) => (
                  <div key={c.id} className="bg-muted/30 rounded-md p-3">
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.relationship} · {c.phone}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-border/50 rounded-lg p-4 space-y-3">
              <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                <Label className="shrink-0">Cohort</Label>
                <Select
                  value={a.cohortId != null ? String(a.cohortId) : "none"}
                  onValueChange={(v) => {
                    if (id == null) return;
                    assignCohort.mutate(
                      { id, data: { cohortId: v === "none" ? null : Number(v) } },
                      { onSuccess: () => { toast({ title: "Cohort updated" }); invalidate(); } },
                    );
                  }}
                >
                  <SelectTrigger className="sm:w-64"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No cohort</SelectItem>
                    {cohorts?.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>{c.name} ({c.state})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {a.reviewNote && (
                <p className="text-sm text-muted-foreground">Previous note: {a.reviewNote}</p>
              )}
              <Textarea
                placeholder="Review note (optional, shared with the applicant)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
              />
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                  disabled={updateStatus.isPending}
                  onClick={() => decide("approved")}
                >
                  <Check className="w-4 h-4 mr-2" /> Approve
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  disabled={updateStatus.isPending}
                  onClick={() => decide("rejected")}
                >
                  <X className="w-4 h-4 mr-2" /> Reject
                </Button>
                <Select onValueChange={(v) => decide(v as Status)}>
                  <SelectTrigger className="sm:w-44"><SelectValue placeholder="Other status…" /></SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s} value={s} className="capitalize">{s.replace(/_/g, " ")}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------ Sponsor codes ----------------------------- */

export function SponsorCodesTab() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: batches, isLoading } = useListSponsorBatches();
  const createBatch = useCreateSponsorBatch();
  const updateBatch = useUpdateSponsorBatch();
  const [sponsorName, setSponsorName] = useState("");
  const [codeCount, setCodeCount] = useState("10");
  const [openBatchId, setOpenBatchId] = useState<number | null>(null);

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["/api/admin/summit/sponsor-batches"] });

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border/60 rounded-2xl p-5">
        <h3 className="font-serif font-bold mb-4">Generate a code batch</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <Input placeholder="Sponsor name (e.g. Goldcoast Foundation)" value={sponsorName} onChange={(e) => setSponsorName(e.target.value)} className="flex-1" />
          <Input type="number" min={1} max={1000} value={codeCount} onChange={(e) => setCodeCount(e.target.value)} className="sm:w-32" />
          <Button
            disabled={createBatch.isPending || !sponsorName.trim() || !Number(codeCount)}
            onClick={() =>
              createBatch.mutate(
                { data: { sponsorName: sponsorName.trim(), codeCount: Number(codeCount) } },
                {
                  onSuccess: () => {
                    toast({ title: "Batch created", description: `${codeCount} single-use codes generated for ${sponsorName.trim()}.` });
                    setSponsorName("");
                    invalidate();
                  },
                },
              )
            }
          >
            {createBatch.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
            Generate
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border/60 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/20 border-b border-border/50">
              <tr>
                <th className="px-4 py-3 font-medium">Sponsor</th>
                <th className="px-4 py-3 font-medium text-right">Codes</th>
                <th className="px-4 py-3 font-medium text-right">Redeemed</th>
                <th className="px-4 py-3 font-medium text-right">Remaining</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {isLoading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Loading…</td></tr>
              ) : !batches?.length ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">No sponsor batches yet.</td></tr>
              ) : (
                batches.map((b) => (
                  <tr key={b.id} className="hover:bg-muted/10">
                    <td className="px-4 py-3">
                      <p className="font-medium">{b.sponsorName}</p>
                      <p className="text-xs text-muted-foreground">Created {new Date(b.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono">{b.codeCount}</td>
                    <td className="px-4 py-3 text-right font-mono">{b.redeemedCount}</td>
                    <td className="px-4 py-3 text-right font-mono">{b.remainingCount}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant={b.active ? "default" : "secondary"}>{b.active ? "Active" : "Deactivated"}</Badge>
                        {b.nearlyExhausted && (
                          <Badge variant="destructive" className="gap-1">
                            <AlertTriangle className="w-3 h-3" /> ~90% redeemed
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      <Button size="sm" variant="outline" onClick={() => setOpenBatchId(b.id)}>
                        View codes
                      </Button>
                      <Button
                        size="sm"
                        variant={b.active ? "destructive" : "default"}
                        disabled={updateBatch.isPending}
                        onClick={() =>
                          updateBatch.mutate(
                            { id: b.id, data: { active: !b.active } },
                            { onSuccess: () => { toast({ title: b.active ? "Batch deactivated" : "Batch reactivated" }); invalidate(); } },
                          )
                        }
                      >
                        {b.active ? "Deactivate" : "Activate"}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <BatchCodesDialog batchId={openBatchId} onClose={() => setOpenBatchId(null)} />
    </div>
  );
}

function BatchCodesDialog({ batchId, onClose }: { batchId: number | null; onClose: () => void }) {
  const { data: codes, isLoading } = useListSponsorBatchCodes(batchId ?? 0, {
    query: {
      enabled: batchId != null,
      queryKey: getListSponsorBatchCodesQueryKey(batchId ?? 0),
    },
  });
  return (
    <Dialog open={batchId != null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif">Batch codes</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="py-8 text-center text-muted-foreground">Loading…</div>
        ) : (
          <div className="divide-y divide-border/30 text-sm">
            {codes?.map((c) => (
              <div key={c.id} className="py-2.5 flex items-center justify-between gap-3">
                <span className="font-mono">{c.code}</span>
                {c.redeemed ? (
                  <span className="text-xs text-muted-foreground text-right">
                    Redeemed{c.redeemedByName ? ` by ${c.redeemedByName}` : ""}
                    {c.redeemedAt ? ` · ${new Date(c.redeemedAt).toLocaleDateString()}` : ""}
                  </span>
                ) : c.active ? (
                  <Badge variant="outline">Available</Badge>
                ) : (
                  <Badge variant="secondary">Inactive</Badge>
                )}
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/* --------------------------------- Cohorts -------------------------------- */

const COHORT_STATUSES = ["draft", "open", "in_progress", "completed", "archived"] as const;

export function CohortsTab() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: cohorts, isLoading } = useListCohorts();
  const createCohort = useCreateCohort();
  const updateCohort = useUpdateCohort();
  const [form, setForm] = useState({ name: "", state: "", startDate: "", endDate: "" });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["/api/admin/summit/cohorts"] });

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border/60 rounded-2xl p-5">
        <h3 className="font-serif font-bold mb-4">Create a cohort</h3>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <Input placeholder="Cohort name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="sm:col-span-2" />
          <Input placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          <Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
        </div>
        <Button
          className="mt-3"
          disabled={createCohort.isPending || !form.name.trim() || !form.state.trim()}
          onClick={() =>
            createCohort.mutate(
              {
                data: {
                  name: form.name.trim(),
                  state: form.state.trim(),
                  ...(form.startDate ? { startDate: form.startDate } : {}),
                  ...(form.endDate ? { endDate: form.endDate } : {}),
                },
              },
              {
                onSuccess: () => {
                  toast({ title: "Cohort created" });
                  setForm({ name: "", state: "", startDate: "", endDate: "" });
                  invalidate();
                },
              },
            )
          }
        >
          <Plus className="w-4 h-4 mr-2" /> Create cohort
        </Button>
      </div>

      <div className="bg-card border border-border/60 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/20 border-b border-border/50">
              <tr>
                <th className="px-4 py-3 font-medium">Cohort</th>
                <th className="px-4 py-3 font-medium">State</th>
                <th className="px-4 py-3 font-medium">Dates</th>
                <th className="px-4 py-3 font-medium text-right">Applicants</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {isLoading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Loading…</td></tr>
              ) : !cohorts?.length ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">No cohorts yet.</td></tr>
              ) : (
                cohorts.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/10">
                    <td className="px-4 py-3 font-medium">{c.name}</td>
                    <td className="px-4 py-3">{c.state}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {c.startDate ?? "—"} → {c.endDate ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono">{c.applicantCount}</td>
                    <td className="px-4 py-3">
                      <Select
                        value={c.status}
                        onValueChange={(v) =>
                          updateCohort.mutate(
                            { id: c.id, data: { status: v as (typeof COHORT_STATUSES)[number] } },
                            { onSuccess: () => { toast({ title: "Cohort updated" }); invalidate(); } },
                          )
                        }
                      >
                        <SelectTrigger className="w-[140px] h-8 text-xs capitalize"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {COHORT_STATUSES.map((s) => (
                            <SelectItem key={s} value={s} className="capitalize">{s.replace(/_/g, " ")}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
