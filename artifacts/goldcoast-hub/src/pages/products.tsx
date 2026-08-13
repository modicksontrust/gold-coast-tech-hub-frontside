import { useListProducts } from "@workspace/api-client-react";
import { ArrowRight, CheckCircle2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function Products() {
  const { data: products, isLoading } = useListProducts();

  const bgImages = [
    "/product-tolumor.jpg",
    "/product-skills.jpg",
    "/product-access.jpg",
    "/product-pokipoki.jpg",
  ];

  return (
    <div className="flex flex-col w-full bg-background min-h-screen">
      <section className="pt-24 pb-16 md:pt-32 md:pb-24 border-b border-border/50 bg-secondary relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-serif font-bold text-secondary-foreground mb-6 leading-tight">
              Digital Infrastructure <br/>
              <span className="text-accent italic">for Tomorrow.</span>
            </h1>
            <p className="text-xl text-secondary-foreground/80 font-sans leading-relaxed">
              We build scalable platforms solving real-world challenges in property, education, talent, and commerce.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-24">
            {isLoading && (
              <div className="space-y-24">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <Skeleton className="aspect-video rounded-2xl" />
                    <div className="space-y-6">
                      <Skeleton className="h-10 w-2/3" />
                      <Skeleton className="h-6 w-1/3" />
                      <Skeleton className="h-24 w-full" />
                      <Skeleton className="h-12 w-40" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {products?.map((product, index) => {
              const isEven = index % 2 === 0;
              const imgIndex = index % bgImages.length;

              return (
                <div key={product.id} className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                  <div className={`order-1 ${isEven ? 'lg:order-1' : 'lg:order-2'}`}>
                    <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border/40 group">
                      <div className="absolute inset-0 bg-primary/20 group-hover:bg-transparent transition-colors duration-700 z-10 mix-blend-overlay"></div>
                      <img 
                        src={bgImages[imgIndex]} 
                        alt={product.name} 
                        className="w-full aspect-video object-cover transition-transform duration-1000 group-hover:scale-105"
                      />
                    </div>
                  </div>
                  
                  <div className={`order-2 ${isEven ? 'lg:order-2' : 'lg:order-1'} space-y-8`}>
                    <div>
                      <h2 className="text-4xl font-serif font-bold text-foreground mb-4">{product.name}</h2>
                      <p className="text-xl font-medium text-primary">{product.tagline}</p>
                    </div>
                    
                    <p className="text-lg text-muted-foreground leading-relaxed">
                      {product.description}
                    </p>
                    
                    <div>
                      <h4 className="text-sm font-semibold font-mono uppercase tracking-wider text-muted-foreground mb-4">Key Features</h4>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {product.features.map((feature, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <CheckCircle2 className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                            <span className="text-foreground/80 leading-snug">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="pt-4">
                      <a href={product.url} target="_blank" rel="noopener noreferrer">
                        <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground group">
                          Visit Platform <ExternalLink className="ml-2 w-4 h-4 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}