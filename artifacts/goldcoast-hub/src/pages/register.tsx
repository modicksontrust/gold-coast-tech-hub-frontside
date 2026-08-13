import { useRegister } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";

const registerSchema = z.object({
  name: z.string().min(1, "Full name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(5, "Phone number is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function Register() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const registerMutation = useRegister();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", phone: "", password: "" },
  });

  const onSubmit = (data: RegisterFormValues) => {
    registerMutation.mutate({ data }, {
      onSuccess: (res) => {
        // In demo mode, API returns demoCode
        toast({ 
          title: "Registration successful", 
          description: res.demoCode ? `Demo code: ${res.demoCode}` : "Please check your email for the verification code." 
        });
        setLocation(`/verify?email=${encodeURIComponent(data.email)}`);
      },
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "Registration failed",
          description: err.data?.message || "An error occurred.",
        });
      }
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-accent/10 via-background to-background pointer-events-none"></div>
      
      <div className="max-w-md w-full space-y-8 relative z-10">
        <div className="text-center">
          <Link href="/">
            <img src="/logo.png" alt="Goldcoast" className="h-16 mx-auto mb-8" />
          </Link>
          <h2 className="mt-6 text-3xl font-serif font-bold text-foreground">
            Join the Hub
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Create an account to manage your membership and bookings.
          </p>
        </div>
        
        <form className="mt-8 space-y-6 bg-card p-8 rounded-2xl shadow-xl border border-border/50" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Full Name</label>
              <Input {...form.register("name")} className="mt-1 h-12" placeholder="Jane Doe" />
              {form.formState.errors.name && <p className="text-sm text-destructive mt-1">{form.formState.errors.name.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium">Email address</label>
              <Input {...form.register("email")} type="email" className="mt-1 h-12" placeholder="jane@example.com" />
              {form.formState.errors.email && <p className="text-sm text-destructive mt-1">{form.formState.errors.email.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium">Phone Number</label>
              <Input {...form.register("phone")} type="tel" className="mt-1 h-12" placeholder="+234..." />
              {form.formState.errors.phone && <p className="text-sm text-destructive mt-1">{form.formState.errors.phone.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium">Password</label>
              <Input {...form.register("password")} type="password" className="mt-1 h-12" placeholder="••••••••" />
              {form.formState.errors.password && <p className="text-sm text-destructive mt-1">{form.formState.errors.password.message}</p>}
            </div>
          </div>

          <Button type="submit" className="w-full h-12 text-lg bg-primary hover:bg-primary/90 text-primary-foreground" disabled={registerMutation.isPending}>
            {registerMutation.isPending ? "Creating account..." : "Continue"}
          </Button>

          <div className="text-center text-sm pt-4 border-t border-border/50">
            <span className="text-muted-foreground">Already a member?</span>{" "}
            <Link href="/login" className="font-medium text-primary hover:text-accent transition-colors">
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}