import { useGetAboutContent } from "@workspace/api-client-react";
import { ArrowRight, Leaf, Shield, Target } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function About() {
  const { data: contentBlocks, isLoading } = useGetAboutContent();

  const getBlock = (key: string) => contentBlocks?.find(b => b.key === key);

  const storyBlock = getBlock('story');
  const missionBlock = getBlock('mission');
  const visionBlock = getBlock('vision');
  const valuesBlock = getBlock('values');
  const foundationBlock = getBlock('foundation_vs_hub');
  const leadershipBlock = getBlock('leadership');

  return (
    <div className="flex flex-col w-full bg-background">
      {/* Header */}
      <section className="pt-24 pb-16 md:pt-32 md:pb-24 border-b border-border/50 bg-secondary relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.8)_0%,transparent_100%)] pointer-events-none"></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-6xl font-serif font-bold text-secondary-foreground mb-6 leading-tight">
              A Decade of Impact.<br/>
              <span className="text-accent italic">A Future in Tech.</span>
            </h1>
            <p className="text-xl text-secondary-foreground/80 font-sans leading-relaxed">
              We are rooted in the Niger Delta, building the infrastructure and community for a digital-first economy.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            
            {/* Left Column: Story & Foundation */}
            <div className="lg:col-span-8 space-y-20">
              
              {/* Story */}
              <div className="prose prose-lg dark:prose-invert prose-headings:font-serif prose-headings:text-foreground prose-p:text-muted-foreground prose-a:text-primary max-w-none">
                {isLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-10 w-2/3" />
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                  </div>
                ) : (
                  <>
                    <h2>{storyBlock?.title || "Our Story"}</h2>
                    <div dangerouslySetInnerHTML={{ __html: storyBlock?.body || "" }} />
                  </>
                )}
              </div>

              <hr className="border-border/60" />

              {/* Foundation vs Hub */}
              <div className="prose prose-lg dark:prose-invert prose-headings:font-serif prose-headings:text-foreground prose-p:text-muted-foreground max-w-none bg-muted/30 p-8 rounded-2xl border border-border/50">
                {isLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-10 w-1/2" />
                    <Skeleton className="h-40 w-full" />
                  </div>
                ) : (
                  <>
                    <h2>{foundationBlock?.title || "Foundation vs. Hub"}</h2>
                    <div dangerouslySetInnerHTML={{ __html: foundationBlock?.body || "" }} />
                  </>
                )}
              </div>

              {/* Leadership */}
              <div className="prose prose-lg dark:prose-invert prose-headings:font-serif prose-headings:text-foreground prose-p:text-muted-foreground max-w-none">
                {isLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-10 w-1/2" />
                    <Skeleton className="h-32 w-full" />
                  </div>
                ) : (
                  <>
                    <h2>{leadershipBlock?.title || "Leadership"}</h2>
                    <div dangerouslySetInnerHTML={{ __html: leadershipBlock?.body || "" }} />
                  </>
                )}
              </div>

            </div>

            {/* Right Column: Mission, Vision, Values */}
            <div className="lg:col-span-4 space-y-10">
              
              <div className="bg-primary text-primary-foreground p-8 rounded-2xl shadow-xl">
                <Target className="w-10 h-10 text-accent mb-6" />
                <h3 className="text-2xl font-serif font-bold mb-4">
                  {missionBlock?.title || "Our Mission"}
                </h3>
                {isLoading ? (
                  <Skeleton className="h-24 w-full bg-primary-foreground/20" />
                ) : (
                  <div className="text-primary-foreground/90 leading-relaxed" dangerouslySetInnerHTML={{ __html: missionBlock?.body || "" }} />
                )}
              </div>

              <div className="bg-card border border-border/80 p-8 rounded-2xl shadow-md">
                <Leaf className="w-10 h-10 text-primary mb-6" />
                <h3 className="text-2xl font-serif font-bold text-foreground mb-4">
                  {visionBlock?.title || "Our Vision"}
                </h3>
                {isLoading ? (
                  <Skeleton className="h-24 w-full" />
                ) : (
                  <div className="text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: visionBlock?.body || "" }} />
                )}
              </div>

              <div className="bg-card border border-border/80 p-8 rounded-2xl shadow-md">
                <Shield className="w-10 h-10 text-primary mb-6" />
                <h3 className="text-2xl font-serif font-bold text-foreground mb-4">
                  {valuesBlock?.title || "Core Values"}
                </h3>
                {isLoading ? (
                  <Skeleton className="h-32 w-full" />
                ) : (
                  <div className="prose prose-sm text-muted-foreground" dangerouslySetInnerHTML={{ __html: valuesBlock?.body || "" }} />
                )}
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t border-border/50 bg-secondary text-secondary-foreground text-center">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-serif font-bold mb-6">Become Part of the Story</h2>
          <p className="text-secondary-foreground/80 mb-8 max-w-xl mx-auto">
            Join a community of innovators, builders, and leaders shaping the future of the Niger Delta.
          </p>
          <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
            <Link href="/membership">
              Explore Membership <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}