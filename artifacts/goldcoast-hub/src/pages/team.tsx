import { useListTeam } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Team() {
  const { data: team, isLoading } = useListTeam();

  return (
    <div className="flex flex-col w-full bg-background min-h-screen">
      <section className="pt-24 pb-16 md:pt-32 md:pb-24 bg-muted/30 border-b border-border/50 text-center">
        <div className="container mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-foreground mb-6">
            Our <span className="text-primary italic">Team</span>
          </h1>
          <p className="text-xl text-muted-foreground font-sans max-w-2xl mx-auto">
            The people building the future of the Niger Delta — drawn from the Foundation's leadership and Nigeria's product ecosystem.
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
                    <Skeleton className="h-20 w-20 rounded-full mb-6" />
                    <Skeleton className="h-7 w-1/2 mb-2" />
                    <Skeleton className="h-4 w-1/3 mb-6" />
                    <Skeleton className="h-20 w-full" />
                  </div>
                ))}
              </>
            )}

            {team?.map(member => (
              <div key={member.id} className="p-8 rounded-2xl border border-border/60 bg-card hover-elevate transition-all duration-300 flex flex-col">
                {member.photoUrl ? (
                  <img
                    src={member.photoUrl}
                    alt={member.name}
                    className="h-20 w-20 rounded-full object-cover border border-accent/40 mb-6"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-full bg-primary/10 border border-accent/40 flex items-center justify-center mb-6">
                    <span className="text-2xl font-serif font-bold text-primary">
                      {member.name.split(" ").map(w => w[0]).slice(0, 2).join("")}
                    </span>
                  </div>
                )}
                <h3 className="text-2xl font-serif font-bold text-foreground mb-1">{member.name}</h3>
                <p className="text-sm font-medium tracking-wide uppercase text-accent-foreground/70 mb-4">{member.role}</p>
                <p className="text-muted-foreground leading-relaxed flex-1">{member.bio}</p>
              </div>
            ))}
          </div>

          {!isLoading && team?.length === 0 && (
            <div className="text-center py-20 text-muted-foreground">
              <p>No team members listed yet.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
