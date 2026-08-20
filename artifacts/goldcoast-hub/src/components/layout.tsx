import { Link, useLocation } from "wouter";
import { Button } from "./ui/button";
import { useGetCurrentUser, useLogout, useGetSiteSettings } from "@workspace/api-client-react";
import { Menu, X, ArrowRight } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: user } = useGetCurrentUser();
  const logoutMutation = useLogout();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { toast } = useToast();
  const { data: settings } = useGetSiteSettings();
  const s = (key: string, fallback = "") => settings?.[key] ?? fallback;

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        toast({ title: "Logged out successfully" });
        setIsMobileMenuOpen(false);
      }
    });
  };

  const primaryLinks = [
    { href: "/about", label: "About" },
    { href: "/products", label: "Products" },
    { href: "/membership", label: "Membership" },
  ];
  const secondaryLinks = [
    { href: "/news", label: "News" },
    { href: "/partners", label: "Partners" },
    { href: "/team", label: "Team" },
    { href: "/contact", label: "Contact" },
  ];
  const navLinks = [...primaryLinks, ...secondaryLinks];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background selection:bg-primary selection:text-primary-foreground">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-6">
          {/* Hamburger (all links on mobile, secondary links on desktop) */}
          <button
            aria-label="Open menu"
            className="-ml-2 h-9 w-9 shrink-0 flex items-center justify-center rounded-md border border-border bg-background text-foreground hover:bg-muted transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/logo.png" alt="Goldcoast Technologies Hub" className="h-9 w-9 object-cover rounded-md border border-accent/60" />
            <span className="hidden sm:flex flex-col leading-tight">
              <span className="font-serif font-semibold text-lg tracking-tight text-foreground">
                {s("site_tagline", "Goldcoast Tech Hub")}
              </span>
              <span className="text-[10px] font-bold tracking-wide text-foreground/80">
                RC No. {s("company_rc_number", "9786049")}
              </span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center ml-auto">
            <div className="flex items-center gap-8 mr-8">
              {primaryLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative text-[13px] font-medium tracking-wide uppercase transition-colors hover:text-primary",
                    "after:absolute after:-bottom-1.5 after:left-0 after:h-px after:bg-accent after:transition-all",
                    location === link.href ? "text-primary after:w-full" : "text-foreground/60 after:w-0 hover:after:w-full"
                  )}
                >
                  {link.label}
                </Link>
              ))}
              {user && (
                <>
                  {user.role === 'applicant' ? (
                    <Link href="/application-status" className={cn("relative text-[13px] font-medium tracking-wide uppercase transition-colors hover:text-primary", location === "/application-status" ? "text-primary" : "text-foreground/60")}>
                      My Application
                    </Link>
                  ) : (
                  <Link href="/dashboard" className={cn("relative text-[13px] font-medium tracking-wide uppercase transition-colors hover:text-primary", location === "/dashboard" ? "text-primary" : "text-foreground/60")}>
                    Dashboard
                  </Link>
                  )}
                  {user.role === 'admin' && (
                    <Link href="/admin" className={cn("relative text-[13px] font-medium tracking-wide uppercase transition-colors hover:text-primary", location.startsWith("/admin") ? "text-primary" : "text-foreground/60")}>
                      Admin
                    </Link>
                  )}
                </>
              )}
            </div>

            <div className="flex items-center gap-3 pl-8 border-l border-border/60">
              {user ? (
                <Button variant="outline" size="sm" onClick={handleLogout} className="border-primary/20">
                  Log out
                </Button>
              ) : (
                <>
                  <Button asChild variant="ghost" size="sm" className="text-foreground/70">
                    <Link href="/login">Sign In</Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link href="/register">
                      Join Hub <ArrowRight className="w-4 h-4 ml-1.5" />
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </nav>

        </div>

        {/* Expanded Menu */}
        {isMobileMenuOpen && (
          <div className="border-b border-border/50 bg-background pb-6 animate-in slide-in-from-top-2">
            <div className="container mx-auto px-4 flex flex-col gap-4 pt-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    "text-lg font-medium transition-colors py-2 border-b border-border/30",
                    // Primary links are already visible in the desktop nav bar
                    primaryLinks.some((p) => p.href === link.href) && "md:hidden",
                    location === link.href ? "text-primary" : "text-foreground/80"
                  )}
                >
                  {link.label}
                </Link>
              ))}
              
              <div className="pt-4 flex flex-col gap-3 md:hidden">
                {user ? (
                  <>
                    <Button asChild variant="outline" className="w-full justify-start">
                      {user.role === 'applicant' ? (
                        <Link href="/application-status" onClick={() => setIsMobileMenuOpen(false)}>
                          My Application
                        </Link>
                      ) : (
                        <Link href="/dashboard" onClick={() => setIsMobileMenuOpen(false)}>
                          Dashboard
                        </Link>
                      )}
                    </Button>
                    {user.role === 'admin' && (
                      <Button asChild variant="outline" className="w-full justify-start">
                        <Link href="/admin" onClick={() => setIsMobileMenuOpen(false)}>
                          Admin
                        </Link>
                      </Button>
                    )}
                    <Button variant="ghost" className="w-full justify-start text-destructive" onClick={handleLogout}>
                      Log out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button asChild variant="outline" className="w-full">
                      <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}>
                        Sign In
                      </Link>
                    </Button>
                    <Button asChild className="w-full">
                      <Link href="/register" onClick={() => setIsMobileMenuOpen(false)}>
                        Join Hub
                      </Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col w-full relative">
        {children}
      </main>

      <footer className="bg-secondary text-secondary-foreground mt-auto py-16 border-t border-primary/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="md:col-span-1 space-y-6">
              <Link href="/" className="flex items-center gap-3">
                <img src="/logo.png" alt="Goldcoast Technologies Hub" className="h-10 w-10 object-cover rounded-md border border-accent/40" />
              </Link>
              <p className="text-secondary-foreground/70 text-sm leading-relaxed max-w-xs whitespace-pre-line">
                {s("footer_tagline", "Where the Delta Meets the Digital.\nBuilding a credible, rooted tech ecosystem in the Niger Delta.")}
              </p>
            </div>
            
            <div>
              <h4 className="font-serif text-lg font-medium mb-6">Organization</h4>
              <ul className="space-y-4 text-sm text-secondary-foreground/70">
                <li><Link href="/about" className="hover:text-accent transition-colors">Our Story</Link></li>
                <li><Link href="/products" className="hover:text-accent transition-colors">Digital Products</Link></li>
                <li><Link href="/partners" className="hover:text-accent transition-colors">Partnerships</Link></li>
                <li><Link href="/news" className="hover:text-accent transition-colors">News & Updates</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-serif text-lg font-medium mb-6">Workspace</h4>
              <ul className="space-y-4 text-sm text-secondary-foreground/70">
                <li><Link href="/membership" className="hover:text-accent transition-colors">Membership</Link></li>
                <li><Link href="/dashboard" className="hover:text-accent transition-colors">Book a Space</Link></li>
                <li><Link href="/login" className="hover:text-accent transition-colors">Member Portal</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-serif text-lg font-medium mb-6">Contact</h4>
              <ul className="space-y-4 text-sm text-secondary-foreground/70">
                <li>{s("contact_address", "Niger Delta, Nigeria")}</li>
                {s("contact_phone") && <li>{s("contact_phone")}</li>}
                <li>{s("contact_email", "hello@goldcoasthub.org")}</li>
                <li>RC No. {s("company_rc_number", "9786049")}</li>
                <li><Link href="/contact" className="hover:text-accent transition-colors mt-2 inline-block text-accent">Send an Inquiry &rarr;</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-16 pt-8 border-t border-secondary-foreground/10 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-secondary-foreground/50">
            <p>&copy; {new Date().getFullYear()} {s("site_name", "Goldcoast Technologies Hub Ltd")}. All rights reserved.</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-secondary-foreground">Privacy Policy</a>
              <a href="#" className="hover:text-secondary-foreground">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
