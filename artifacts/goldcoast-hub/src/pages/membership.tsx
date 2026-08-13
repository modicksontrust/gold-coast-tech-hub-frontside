import { useListTiers, useGetCurrentUser } from "@workspace/api-client-react";
import { CheckCircle2, Crown, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useLocation } from "wouter";

export default function Membership() {
  const { data: tiers, isLoading } = useListTiers();
  const { data: user } = useGetCurrentUser();
  const [, setLocation] = useLocation();

  const handleAction = () => {
    if (user) {
      setLocation("/dashboard");
    } else {
      setLocation("/register");
    }
  };

  return (
    <div className="flex flex-col w-full bg-background min-h-screen">
      <section className="pt-24 pb-16 md:pt-32 md:pb-24 border-b border-border/50 bg-secondary relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.8)_0%,transparent_60%)] pointer-events-none"></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="max-w-3xl mx-auto space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/20 text-accent text-sm font-medium">
              <Crown className="w-4 h-4" /> Premium Workspace
            </span>
            <h1 className="text-5xl md:text-6xl font-serif font-bold text-secondary-foreground leading-tight">
              Work from the <span className="text-accent italic">Hub.</span>
            </h1>
            <p className="text-xl text-secondary-foreground/80 font-sans leading-relaxed">
              Join a community of focused professionals. High-speed internet, uninterrupted power, and an environment designed for deep work.
            </p>
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading && (
              <>
                {[1, 2, 3].map(i => (
                  <div key={i} className="rounded-2xl border border-border/50 p-8 space-y-6">
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-12 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-40 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ))}
              </>
            )}

            {tiers?.map((tier, index) => {
              const isPopular = index === 1; // Highlight the middle tier usually
              return (
                <div 
                  key={tier.id} 
                  className={`relative flex flex-col rounded-2xl border bg-card p-8 transition-all duration-300 ${
                    isPopular 
                      ? 'border-primary shadow-xl shadow-primary/5 md:-translate-y-4' 
                      : 'border-border/60 hover-elevate'
                  }`}
                >
                  {isPopular && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                      <Zap className="w-3 h-3" /> Most Popular
                    </div>
                  )}

                  <div className="mb-8">
                    <h3 className="text-2xl font-serif font-bold text-foreground mb-2">{tier.name}</h3>
                    <p className="text-muted-foreground text-sm">{tier.description}</p>
                  </div>
                  
                  <div className="mb-8">
                    <div className="flex items-baseline text-foreground">
                      <span className="text-4xl font-bold tracking-tight font-serif">₦{tier.priceNgn.toLocaleString()}</span>
                      <span className="text-muted-foreground ml-2 font-medium">/ {tier.periodMonths} {tier.periodMonths === 1 ? 'month' : 'months'}</span>
                    </div>
                  </div>

                  <ul className="space-y-4 mb-8 flex-1">
                    {tier.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm">
                        <CheckCircle2 className={`w-5 h-5 shrink-0 ${isPopular ? 'text-primary' : 'text-muted-foreground'}`} />
                        <span className="text-foreground/80">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button 
                    onClick={handleAction}
                    size="lg" 
                    className={`w-full ${isPopular ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'bg-secondary text-secondary-foreground hover:bg-secondary/90'}`}
                  >
                    {user ? "Subscribe in Dashboard" : "Sign Up Now"}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 bg-muted/30 border-t border-border/50 text-center">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-3xl font-serif font-bold mb-6">Need a custom enterprise solution?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            We offer dedicated private offices and corporate team packages for growing organizations.
          </p>
          <Button asChild variant="outline" size="lg" className="border-primary/20 hover:bg-primary/5">
            <Link href="/contact">
              Contact our Team
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}