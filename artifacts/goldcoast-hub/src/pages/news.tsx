import { useListNews } from "@workspace/api-client-react";
import { Link } from "wouter";
import { ArrowRight, Calendar, Newspaper, Mail } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";

export default function News() {
  const [activeTab, setActiveTab] = useState("all");
  
  const { data: allNews, isLoading } = useListNews();

  const filteredNews = activeTab === "all" 
    ? allNews 
    : allNews?.filter(n => n.type === activeTab);

  const getIcon = (type: string) => {
    if (type === 'event') return <Calendar className="w-4 h-4 mr-2" />;
    if (type === 'newsletter') return <Mail className="w-4 h-4 mr-2" />;
    return <Newspaper className="w-4 h-4 mr-2" />;
  };

  return (
    <div className="flex flex-col w-full bg-background min-h-screen">
      <section className="pt-20 pb-16 bg-muted/30 border-b border-border/50 text-center">
        <div className="container mx-auto px-4">
          <h1 className="text-5xl font-serif font-bold text-foreground mb-6">
            News & <span className="text-primary italic">Updates</span>
          </h1>
          <p className="text-xl text-muted-foreground font-sans max-w-2xl mx-auto">
            Insights, events, and announcements from the Goldcoast ecosystem.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="mb-12">
            <div className="flex justify-center">
              <TabsList className="bg-muted p-1">
                <TabsTrigger value="all">All Updates</TabsTrigger>
                <TabsTrigger value="in_the_news">In the News</TabsTrigger>
                <TabsTrigger value="event">Events</TabsTrigger>
                <TabsTrigger value="newsletter">Newsletters</TabsTrigger>
              </TabsList>
            </div>
          </Tabs>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading && (
              <>
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="rounded-2xl border border-border/60 p-6 space-y-4">
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                ))}
              </>
            )}

            {!isLoading && filteredNews?.map((item) => (
              <Link key={item.id} href={`/news/${item.id}`} className="group flex flex-col h-full bg-card rounded-2xl border border-border/60 hover-elevate transition-all duration-300">
                <div className="p-8 flex flex-col h-full">
                  <div className="mb-6 flex items-center justify-between">
                    <span className="inline-flex items-center px-3 py-1 rounded bg-secondary/5 text-secondary text-xs font-mono font-medium tracking-wide uppercase">
                      {getIcon(item.type)} {item.type.replace(/_/g, ' ')}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {new Date(item.publishedAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-serif font-bold text-foreground mb-4 group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                  
                  <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3 mb-8 flex-1">
                    {item.excerpt}
                  </p>
                  
                  <div className="mt-auto pt-4 border-t border-border/50">
                    <span className="text-primary font-medium text-sm flex items-center group-hover:text-accent transition-colors">
                      Read full article <ArrowRight className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {!isLoading && filteredNews?.length === 0 && (
            <div className="text-center py-20">
              <p className="text-muted-foreground text-lg">No updates found in this category.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}