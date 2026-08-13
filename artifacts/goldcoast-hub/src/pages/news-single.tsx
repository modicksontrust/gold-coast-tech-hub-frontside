import { useGetNewsItem, getGetNewsItemQueryKey } from "@workspace/api-client-react";
import { Link, useParams, useLocation } from "wouter";
import { ArrowLeft, Calendar, MapPin } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function NewsSingle() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const [, setLocation] = useLocation();

  const { data: item, isLoading, error } = useGetNewsItem(id, {
    query: {
      enabled: !!id,
      queryKey: getGetNewsItemQueryKey(id),
    }
  });

  if (error) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-serif font-bold mb-4">Article not found</h2>
        <Button onClick={() => setLocation('/news')}>Back to News</Button>
      </div>
    );
  }

  return (
    <article className="flex flex-col w-full bg-background min-h-screen">
      <div className="container mx-auto px-4 pt-12 pb-8 max-w-4xl">
        <Link href="/news" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-12">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to all updates
        </Link>

        {isLoading ? (
          <div className="space-y-8">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-3/4" />
            <Skeleton className="h-4 w-40" />
            <div className="pt-12 space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </div>
        ) : item ? (
          <>
            <div className="space-y-6 mb-12">
              <span className="inline-block px-3 py-1 rounded bg-secondary/10 text-secondary text-sm font-mono font-medium tracking-wide uppercase">
                {item.type.replace(/_/g, ' ')}
              </span>
              
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground leading-tight">
                {item.title}
              </h1>
              
              <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground font-mono">
                <span>Published: {new Date(item.publishedAt).toLocaleDateString()}</span>
                
                {item.eventDate && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" /> 
                    Event: {new Date(item.eventDate).toLocaleDateString()}
                  </span>
                )}
                
                {item.eventLocation && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" /> 
                    {item.eventLocation}
                  </span>
                )}
              </div>
            </div>

            <div className="prose prose-lg dark:prose-invert prose-headings:font-serif prose-headings:text-foreground prose-p:text-muted-foreground prose-a:text-primary max-w-none">
              <div dangerouslySetInnerHTML={{ __html: item.body }} />
            </div>
          </>
        ) : null}
      </div>
    </article>
  );
}