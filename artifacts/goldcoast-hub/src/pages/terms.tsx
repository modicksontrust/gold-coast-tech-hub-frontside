import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ScrollText } from "lucide-react";
import { useGetSiteSettings } from "@workspace/api-client-react";

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "1. Truthful Disclosure",
    body: [
      "All information provided in your application — including personal details, education history, technology exposure, bank details, medical conditions, allergies, and emergency contacts — must be complete, accurate, and truthful.",
      "Any falsified, misleading, or materially incomplete information discovered at any stage of the programme is grounds for immediate disqualification of the application or dismissal from the Summit without refund of any costs incurred by the applicant.",
    ],
  },
  {
    title: "2. Criminal History Disclosure",
    body: [
      "Applicants must disclose any past criminal convictions or pending criminal proceedings when requested by the organisers. Failure to disclose is treated as a breach of the truthful-disclosure obligation above.",
      "A disclosed criminal history does not automatically disqualify an applicant; each case is reviewed individually with regard to the safety of participants, staff, and host communities.",
    ],
  },
  {
    title: "3. Code of Conduct",
    body: [
      "Participants must treat fellow participants, mentors, staff, volunteers, and host-community members with respect at all times. Harassment, discrimination, intimidation, violence, theft, possession of illegal substances, or any conduct that endangers others or brings the Summit into disrepute is strictly prohibited.",
      "Participants must follow the reasonable instructions of Summit staff and mentors, attend required sessions, and care for equipment, learning materials, and facilities provided to them.",
    ],
  },
  {
    title: "4. Safety Disclaimer & Protocols",
    body: [
      "The Summit includes in-person activities. While the organisers take reasonable measures to provide a safe environment, participation is at the applicant's own risk, and the organisers are not liable for personal injury, illness, or loss of property except where caused by the organisers' proven gross negligence.",
      "Participants must comply with all published safety protocols, including venue rules, emergency procedures, transportation guidance, and any health measures in force during the programme. Medical conditions and allergies disclosed in the application are used solely to plan for participant welfare and emergency response.",
      "Emergency contacts provided in the application may be contacted in the event of a medical or safety incident.",
    ],
  },
  {
    title: "5. Dismissal for Violation",
    body: [
      "The organisers may dismiss any participant from the Summit, at any stage, for violation of these Terms & Conditions, the Code of Conduct, or safety protocols. Dismissal decisions take effect immediately.",
      "A dismissed participant forfeits any outstanding programme benefits, including stipends not yet earned, and may be barred from future editions of the Summit.",
    ],
  },
  {
    title: "6. Dispute Resolution",
    body: [
      "Any dispute, controversy, or claim arising out of or relating to the Summit, these Terms & Conditions, or a participant's involvement in the programme shall first be pursued through good-faith negotiation with the organisers.",
      "Where negotiation fails, the dispute shall be referred to and finally resolved by arbitration before a panel of three (3) arbitrators seated in Bayelsa State, Nigeria, conducted in accordance with the Arbitration and Mediation Act of Nigeria. Each party shall nominate one arbitrator and the two nominated arbitrators shall jointly appoint the presiding arbitrator.",
      "The losing party shall bear the costs of the arbitration, including the fees of the arbitrators and the reasonable legal costs of the prevailing party, unless the tribunal determines otherwise for good cause.",
    ],
  },
  {
    title: "7. General",
    body: [
      "The organisers may update these Terms & Conditions where reasonably necessary; material changes will be communicated to applicants and participants.",
      "By ticking the acceptance box on the application form, you confirm that you have read, understood, and agreed to be bound by these Terms & Conditions.",
    ],
  },
];

export default function Terms() {
  const { data: settings } = useGetSiteSettings();
  const summitName = settings?.summit_callout_title ?? "Niger Delta Next Summit 2026";
  const summitTheme = settings?.summit_callout_desc ?? "Theme: AI & Digital Skills";

  return (
    <div className="w-full">
      <section className="bg-primary text-primary-foreground pt-20 pb-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
          <div className="flex items-center gap-3 mb-3">
            <ScrollText className="w-6 h-6 text-accent" />
            <span className="text-xs font-bold uppercase tracking-wider bg-accent text-accent-foreground px-2 py-1 rounded">
              Summit
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold">
            Terms & Conditions
          </h1>
          <p className="text-primary-foreground/80 mt-2">
            {summitName} · {summitTheme} — please read carefully before applying.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl space-y-10">
          {SECTIONS.map((s) => (
            <div key={s.title} className="space-y-3">
              <h2 className="text-xl font-serif font-bold text-foreground">
                {s.title}
              </h2>
              {s.body.map((p, i) => (
                <p key={i} className="text-muted-foreground leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          ))}

          <div className="pt-6 border-t border-border/50">
            <Button asChild variant="outline">
              <Link href="/apply">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to the application
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
