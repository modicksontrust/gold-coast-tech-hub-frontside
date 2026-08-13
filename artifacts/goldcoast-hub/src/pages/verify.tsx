import { useVerifyEmail } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useEffect } from "react";

const verifySchema = z.object({
  email: z.string().email(),
  code: z.string().min(4, "Verification code is required"),
});

type VerifyFormValues = z.infer<typeof verifySchema>;

export default function Verify() {
  const { toast } = useToast();
  const [location, setLocation] = useLocation();
  const verifyMutation = useVerifyEmail();
  
  const searchParams = new URLSearchParams(window.location.search);
  const emailParam = searchParams.get('email') || '';

  const form = useForm<VerifyFormValues>({
    resolver: zodResolver(verifySchema),
    defaultValues: { email: emailParam, code: "" },
  });

  useEffect(() => {
    if (!emailParam) {
      setLocation('/register');
    }
  }, [emailParam, setLocation]);

  const onSubmit = (data: VerifyFormValues) => {
    verifyMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Email verified", description: "Your account is now active." });
        setLocation("/dashboard");
      },
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "Verification failed",
          description: err.data?.message || "Invalid or expired code.",
        });
      }
    });
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-serif font-bold text-foreground">
            Verify your email
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            We sent a verification code to <span className="font-medium text-foreground">{emailParam}</span>.
          </p>
          <div className="mt-4 p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground border border-border/50">
            <span className="block font-medium mb-1">Demo Mode Notice</span>
            In production, this code arrives via email. For this demo, check the success toast from the previous step.
          </div>
        </div>
        
        <form className="mt-8 space-y-6 bg-card p-8 rounded-2xl shadow-xl border border-border/50" onSubmit={form.handleSubmit(onSubmit)}>
          <input type="hidden" {...form.register("email")} />
          
          <div>
            <label className="text-sm font-medium">Verification Code</label>
            <Input 
              {...form.register("code")} 
              className="mt-1 h-12 text-center text-xl tracking-widest font-mono" 
              placeholder="000000"
              maxLength={6}
            />
            {form.formState.errors.code && <p className="text-sm text-destructive mt-1">{form.formState.errors.code.message}</p>}
          </div>

          <Button type="submit" className="w-full h-12 text-lg bg-primary hover:bg-primary/90 text-primary-foreground" disabled={verifyMutation.isPending}>
            {verifyMutation.isPending ? "Verifying..." : "Verify & Login"}
          </Button>
        </form>
      </div>
    </div>
  );
}