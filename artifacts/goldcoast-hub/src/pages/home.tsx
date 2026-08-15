import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, ChevronRight, Globe, Layers, Sparkles, Users } from "lucide-react";
import { useListProducts, useListNews } from "@workspace/api-client-react";

export default function Home() {
  const { data: products } = useListProducts();
  const { data: news } = useListNews();

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center pt-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="/hero-bg.jpg" 
            alt="Digital abstract background" 
            className="w-full h-full object-cover object-center opacity-[0.15] dark:opacity-10 mix-blend-multiply"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/95 to-background z-10" />
        </div>
        
        {/* Summit call-out — top-right, above the impact badge */}
        <div className="absolute top-6 right-4 sm:right-8 z-30 animate-in fade-in slide-in-from-top-4 duration-700 max-w-[280px] sm:max-w-xs">
          <div className="rounded-xl border border-accent/40 bg-card/90 backdrop-blur-sm shadow-lg p-4 text-left space-y-2">
            <p className="text-sm font-semibold text-foreground leading-snug">
              Niger Delta Tech &amp; Innovation Summit 2026
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              A free-to-apply 30-day AI &amp; digital skills training: online courses, an intensive bootcamp, and a week of in-person product building with expert mentors — ending with awards at the Grand Finale Summit.
            </p>
            <Button
              asChild
              size="sm"
              className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90 shadow font-semibold px-4 w-full"
            >
              <Link href="/apply">
                <Sparkles className="w-4 h-4 mr-2" /> Apply for the Summit
              </Link>
            </Button>
          </div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="max-w-4xl mx-auto text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm font-medium mb-4">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
              </span>
              12+ Years of Impact in the Niger Delta
            </div>
            
            <h1 className="text-5xl md:text-7xl font-serif font-bold text-foreground leading-[1.1] tracking-tight">
              Where the Delta Meets <br className="hidden md:block"/>
              <span className="text-primary italic">the Digital.</span>
            </h1>
            
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto font-sans">
              Goldcoast Technologies Hub is the commercial tech arm of the Goldcoast Developmental Foundation. We build world-class digital products and provide a premium workspace for innovators.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Button asChild size="lg" className="w-full sm:w-auto text-lg h-14 px-8 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
                <Link href="/membership">
                  Join the Workspace
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="w-full sm:w-auto text-lg h-14 px-8 rounded-md border-border/80 bg-background/50 backdrop-blur hover:bg-muted transition-all">
                <Link href="/products">
                  Explore Products
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Credibility Band */}
      <section className="border-y border-border/50 bg-muted/30 py-12 relative z-30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-border/40">
            <div className="space-y-2">
              <h3 className="text-4xl font-serif font-semibold text-primary">12+</h3>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Years Active</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-4xl font-serif font-semibold text-primary">4</h3>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Flagship Products</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-4xl font-serif font-semibold text-primary">500+</h3>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Community Members</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-4xl font-serif font-semibold text-primary">1</h3>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Premium Hub</p>
            </div>
          </div>
        </div>
      </section>

      {/* Products Showcase */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
            <div className="max-w-2xl space-y-4">
              <h2 className="text-4xl font-serif font-bold text-foreground">Digital Infrastructure for a Modern Economy</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Beyond physical spaces, we build platforms that solve real problems in property, education, employment, and commerce.
              </p>
            </div>
            <Button asChild variant="ghost" className="group font-medium text-primary hover:text-primary/80 hover:bg-primary/5">
              <Link href="/products">
                View all platforms <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {products?.slice(0, 4).map((product, i) => {
              const bgImages = [
                "/product-tolumor.jpg",
                "/product-skills.jpg",
                "/product-access.jpg",
                "/product-pokipoki.jpg",
              ];
              
              return (
                <div key={product.id} className="group relative rounded-2xl overflow-hidden border border-border/60 bg-card hover-elevate transition-all duration-500 hover:border-primary/30">
                  <div className="aspect-[21/9] relative overflow-hidden bg-muted">
                    <img 
                      src={bgImages[i % bgImages.length]} 
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6">
                      <h3 className="text-2xl font-serif font-bold text-white mb-2">{product.name}</h3>
                      <p className="text-white/80 font-medium">{product.tagline}</p>
                    </div>
                  </div>
                  <div className="p-8 space-y-6">
                    <p className="text-muted-foreground line-clamp-2">{product.description}</p>
                    <ul className="space-y-2">
                      {product.features.slice(0, 2).map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
                          <span className="text-foreground/80">{feat}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-4 border-t border-border/50">
                      <a href={product.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-primary font-semibold hover:text-accent transition-colors">
                        Visit Platform <ChevronRight className="ml-1 w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Latest News */}
      <section className="py-24 bg-muted/30 border-t border-border/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <h2 className="text-4xl font-serif font-bold text-foreground">Latest from the Hub</h2>
            <p className="text-lg text-muted-foreground">Updates, events, and insights from our ecosystem.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {news?.slice(0, 3).map((item) => (
              <Link key={item.id} href={`/news/${item.id}`} className="group flex flex-col h-full bg-background rounded-xl border border-border/60 hover-elevate transition-all duration-300">
                <div className="p-8 flex flex-col h-full">
                  <div className="mb-4">
                    <span className="inline-block px-3 py-1 rounded bg-secondary/5 text-secondary text-xs font-mono font-medium tracking-wide uppercase">
                      {item.type.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <h3 className="text-xl font-serif font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-1">
                    {item.excerpt}
                  </p>
                  <div className="mt-auto flex items-center justify-between text-sm">
                    <span className="font-mono text-muted-foreground">
                      {new Date(item.publishedAt).toLocaleDateString()}
                    </span>
                    <span className="text-primary font-medium flex items-center group-hover:translate-x-1 transition-transform">
                      Read more <ArrowRight className="ml-1 w-4 h-4" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          
          <div className="mt-12 text-center">
            <Button asChild variant="outline" size="lg" className="border-primary/20 hover:bg-primary/5">
              <Link href="/news">
                View all news
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}