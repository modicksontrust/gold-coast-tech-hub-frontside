import { useLogin } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { ArrowRight } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const loginMutation = useLogin();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (data: LoginFormValues) => {
    loginMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Welcome back", description: "Successfully logged in." });
        setLocation("/dashboard");
      },
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "Login failed",
          description: err.data?.message || "Please check your credentials.",
        });
      }
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none"></div>
      
      <div className="max-w-md w-full space-y-8 relative z-10">
        <div className="text-center">
          <Link href="/">
            <img src="/logo.png" alt="Goldcoast" className="h-16 mx-auto mb-8" />
          </Link>
          <h2 className="mt-6 text-3xl font-serif font-bold text-foreground">
            Welcome back
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to access your member portal
          </p>
        </div>
        
        <form className="mt-8 space-y-6 bg-card p-8 rounded-2xl shadow-xl border border-border/50" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Email address</label>
              <Input 
                {...form.register("email")} 
                type="email" 
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="mt-1 h-12"
                placeholder="you@example.com"
              />
              {form.formState.errors.email && (
                <p className="text-sm text-destructive mt-1">{form.formState.errors.email.message}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium">Password</label>
              <Input 
                {...form.register("password")} 
                type="password" 
                className="mt-1 h-12"
                placeholder="••••••••"
              />
              {form.formState.errors.password && (
                <p className="text-sm text-destructive mt-1">{form.formState.errors.password.message}</p>
              )}
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 text-lg bg-primary hover:bg-primary/90 text-primary-foreground" 
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? "Signing in..." : "Sign in"}
          </Button>

          <div className="text-center text-sm pt-4 border-t border-border/50">
            <span className="text-muted-foreground">Don't have an account?</span>{" "}
            <Link href="/register" className="font-medium text-primary hover:text-accent transition-colors inline-flex items-center">
              Apply for Membership <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}