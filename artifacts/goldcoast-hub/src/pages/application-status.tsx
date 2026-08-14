import {
  getGetMySummitApplicationQueryKey,
  useGetCurrentUser,
  useGetMySummitApplication,
} from "@workspace/api-client-react";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Clock, XCircle, GraduationCap, AlertTriangle, Rocket } from "lucide-react";

const STATUS_META: Record<
  string,
  { label: string; description: string; icon: React.ReactNode; tone: string }
> = {
  pending_review: {
    label: "Pending Review",
    description:
      "Your application has been received and is in the review queue. We'll update your status here once a decision is made.",
    icon: <Clock className="w-8 h-8" />,
    tone: "bg-amber-100 text-amber-700",
  },
  approved: {
    label: "Approved",
    description:
      "Congratulations! Your application has been approved. Watch this space — your learning journey details will appear here.",
    icon: <CheckCircle2 className="w-8 h-8" />,
    tone: "bg-green-100 text-green-700",
  },
  active: {
    label: "Active",
    description: "You are an active Summit participant. Keep going!",
    icon: <Rocket className="w-8 h-8" />,
    tone: "bg-green-100 text-green-700",
  },
  completed: {
    label: "Completed",
    description: "You have completed the Summit programme. Welcome to the alumni community!",
    icon: <GraduationCap className="w-8 h-8" />,
    tone: "bg-primary/10 text-primary",
  },
  dismissed: {
    label: "Dismissed",
    description:
      "Your participation has been ended due to a violation of the programme terms.",
    icon: <AlertTriangle className="w-8 h-8" />,
    tone: "bg-red-100 text-red-700",
  },
  rejected: {
    label: "Not Selected",
    description:
      "Unfortunately your application was not selected this time. We encourage you to apply for a future cohort.",
    icon: <XCircle className="w-8 h-8" />,
    tone: "bg-red-100 text-red-700",
  },
};

export default function ApplicationStatus() {
  const { data: user, isLoading: userLoading } = useGetCurrentUser();
  const { data: app, isLoading, error } = useGetMySummitApplication({
    query: {
      enabled: !!user,
      retry: false,
      queryKey: getGetMySummitApplicationQueryKey(),
    },
  });
  const [, setLocation] = useLocation();

  if (userLoading) return null;
  if (!user) {
    setLocation("/login");
    return null;
  }

  if (isLoading) {
    return <div className="py-32 text-center text-muted-foreground">Loading…</div>;
  }

  if (error || !app) {
    return (
      <div className="py-32 text-center space-y-4">
        <p className="text-muted-foreground">
          No Summit application is linked to this account.
        </p>
        <Button asChild>
          <Link href="/apply">Apply for the Summit</Link>
        </Button>
      </div>
    );
  }

  const meta = STATUS_META[app.status] ?? STATUS_META["pending_review"]!;

  return (
    <div className="w-full">
      <section className="bg-primary text-primary-foreground pt-20 pb-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider bg-accent text-accent-foreground px-2 py-1 rounded">
            Summit
          </span>
          <h1 className="text-3xl font-serif font-bold mt-3">
            Application Status
          </h1>
          <p className="text-primary-foreground/80 mt-1">
            {app.firstName} {app.lastName} — Application #{app.applicantId}
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4 max-w-2xl space-y-6">
          <div className="bg-card border border-border/60 rounded-2xl p-8 flex flex-col items-center text-center gap-4">
            <div className={`rounded-full p-4 ${meta.tone}`}>{meta.icon}</div>
            <h2 className="text-2xl font-serif font-bold">{meta.label}</h2>
            <p className="text-muted-foreground max-w-md">{meta.description}</p>
            {app.reviewNote && (
              <div className="mt-2 w-full bg-muted/40 border border-border/50 rounded-lg p-4 text-sm text-left">
                <p className="font-medium mb-1">Note from the review team</p>
                <p className="text-muted-foreground">{app.reviewNote}</p>
              </div>
            )}
          </div>

          <div className="bg-card border border-border/60 rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
            <div>
              <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">
                Sponsorship
              </p>
              <p className="font-medium capitalize">
                {app.sponsorshipType.replace("_", "-")}
                {app.sponsorName ? ` — ${app.sponsorName}` : ""}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">
                Cohort
              </p>
              <p className="font-medium">{app.cohortName ?? "Not yet assigned"}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">
                Submitted
              </p>
              <p className="font-medium">
                {new Date(app.submittedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
