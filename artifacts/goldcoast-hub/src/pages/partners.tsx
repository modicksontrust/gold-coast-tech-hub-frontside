import { useListPartners } from "@workspace/api-client-react";
import { ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Partners() {
  const { data: partners, isLoading } = useListPartners();

  return (
    <div className="flex flex-col w-full bg-background min-h-screen">
      <section className="pt-24 pb-16 md:pt-32 md:pb-24 bg-muted/30 border-b border-border/50 text-center">
        <div className="container mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-foreground mb-6">
            Our <span className="text-primary italic">Partners</span>
          </h1>
          <p className="text-xl text-muted-foreground font-sans max-w-2xl mx-auto">
            Collaboration is at the heart of the Goldcoast ecosystem. We work with leading organizations to drive innovation and impact in the Niger Delta.
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {isLoading && (
              <>
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="p-8 rounded-2xl border border-border/60 bg-card">
                    <Skeleton className="h-8 w-1/2 mb-4" />
                    <Skeleton className="h-20 w-full mb-6" />
                    <Skeleton className="h-4 w-1/4" />
                  </div>
                ))}
              </>
            )}

            {partners?.map(partner => (
              <div key={partner.id} className="p-8 rounded-2xl border border-border/60 bg-card hover-elevate transition-all duration-300 flex flex-col">
                <h3 className="text-2xl font-serif font-bold text-foreground mb-4">{partner.name}</h3>
                <p className="text-muted-foreground leading-relaxed mb-8 flex-1">
                  {partner.description}
                </p>
                {partner.url && (
                  <a 
                    href={partner.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-sm font-medium text-primary hover:text-accent transition-colors mt-auto"
                  >
                    Visit Website <ExternalLink className="ml-1 w-4 h-4" />
                  </a>
                )}
              </div>
            ))}
          </div>

          {!isLoading && partners?.length === 0 && (
            <div className="text-center py-20 text-muted-foreground">
              <p>No partners listed yet.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}