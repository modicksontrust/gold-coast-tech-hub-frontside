import { 
  useGetCurrentUser, 
  useGetMembership, 
  useListMyPayments, 
  useListMyBookings, 
  useUpdateProfile,
  useListTiers,
  useSubscribeMembership,
  useCreateBooking,
  useCancelBooking,
  getGetMembershipQueryKey,
  getListMyPaymentsQueryKey,
  getListMyBookingsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Crown, CreditCard, Calendar as CalendarIcon, User as UserIcon, LogOut, CheckCircle2, Clock, MapPin, Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocation } from "wouter";

const profileSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(5, "Phone is required"),
});

const bookingSchema = z.object({
  date: z.string().min(1, "Date is required"),
  slot: z.enum(["morning", "afternoon", "full_day"]),
  space: z.enum(["hot_desk", "meeting_room", "private_office"]),
});

export default function Dashboard() {
  const { data: user, isLoading: isUserLoading } = useGetCurrentUser();
  const { data: membership, isLoading: isMembershipLoading } = useGetMembership();
  const { data: payments } = useListMyPayments();
  const { data: bookings } = useListMyBookings();
  const { data: tiers } = useListTiers();
  
  const updateProfile = useUpdateProfile();
  const subscribe = useSubscribeMembership();
  const createBooking = useCreateBooking();
  const cancelBooking = useCancelBooking();
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    values: { name: user?.name || "", phone: user?.phone || "" },
  });

  const bookingForm = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: { date: "", slot: "full_day" as any, space: "hot_desk" as any },
  });

  if (isUserLoading) return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (!user) {
    setLocation("/login");
    return null;
  }

  const onProfileSubmit = (data: any) => {
    updateProfile.mutate({ data }, {
      onSuccess: () => toast({ title: "Profile updated successfully" }),
      onError: (err) => toast({ variant: "destructive", title: "Error", description: (err.data as { message?: string } | undefined)?.message })
    });
  };

  const onSubscribe = (tierId: number) => {
    subscribe.mutate({ data: { tierId } }, {
      onSuccess: () => {
        toast({ title: "Membership activated", description: "Your payment was successful." });
        queryClient.invalidateQueries({ queryKey: getGetMembershipQueryKey() });
        queryClient.invalidateQueries({ queryKey: getListMyPaymentsQueryKey() });
      },
      onError: (err) => toast({ variant: "destructive", title: "Error", description: (err.data as { message?: string } | undefined)?.message })
    });
  };

  const onBook = (data: any) => {
    createBooking.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Workspace booked successfully" });
        bookingForm.reset();
        queryClient.invalidateQueries({ queryKey: getListMyBookingsQueryKey() });
      },
      onError: (err) => toast({ variant: "destructive", title: "Error", description: (err.data as { message?: string } | undefined)?.message })
    });
  };

  const onCancelBooking = (id: number) => {
    cancelBooking.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Booking cancelled" });
        queryClient.invalidateQueries({ queryKey: getListMyBookingsQueryKey() });
      }
    });
  };

  return (
    <div className="flex flex-col w-full bg-muted/20 min-h-screen">
      <div className="bg-secondary text-secondary-foreground pt-20 pb-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-serif font-bold mb-2">Member Portal</h1>
          <p className="text-secondary-foreground/80">Welcome back, {user.name.split(' ')[0]}</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          
          <div className="lg:w-1/4">
            <div className="bg-card rounded-2xl border border-border/60 p-6 space-y-6 sticky top-28">
              <div className="flex items-center gap-4 pb-6 border-b border-border/50">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-serif font-bold text-xl uppercase">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-medium text-foreground">{user.name}</h3>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="text-sm">
                  <span className="text-muted-foreground block mb-1">Status</span>
                  {membership && membership.status === 'active' ? (
                    <span className="inline-flex items-center text-green-600 bg-green-50 px-2 py-1 rounded-md font-medium">
                      <CheckCircle2 className="w-4 h-4 mr-1" /> Active Member
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-amber-600 bg-amber-50 px-2 py-1 rounded-md font-medium">
                      <Clock className="w-4 h-4 mr-1" /> No active plan
                    </span>
                  )}
                </div>
                
                {membership?.membershipId && (
                  <div className="text-sm">
                    <span className="text-muted-foreground block mb-1">Member ID</span>
                    <span className="font-mono font-medium text-foreground bg-muted px-2 py-1 rounded">{membership.membershipId}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:w-3/4">
            <Tabs defaultValue="membership" className="w-full">
              <TabsList className="bg-card border border-border/50 p-1 mb-8 w-full justify-start overflow-x-auto">
                <TabsTrigger value="membership" className="gap-2"><Crown className="w-4 h-4" /> Membership</TabsTrigger>
                <TabsTrigger value="bookings" className="gap-2"><CalendarIcon className="w-4 h-4" /> Bookings</TabsTrigger>
                <TabsTrigger value="payments" className="gap-2"><CreditCard className="w-4 h-4" /> Payments</TabsTrigger>
                <TabsTrigger value="profile" className="gap-2"><UserIcon className="w-4 h-4" /> Profile</TabsTrigger>
              </TabsList>

              <TabsContent value="membership" className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                {membership?.status === 'active' ? (
                  <div className="bg-primary text-primary-foreground rounded-2xl p-8 shadow-xl">
                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-6">
                      <div>
                        <h3 className="text-sm uppercase tracking-wider text-primary-foreground/80 mb-2 font-mono">Current Plan</h3>
                        <p className="text-3xl font-serif font-bold">{membership.tierName}</p>
                      </div>
                      <div className="text-left md:text-right">
                        <p className="text-sm text-primary-foreground/80 mb-1">Renews On</p>
                        <p className="font-medium">{new Date(membership.renewsAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-8 mb-8">
                    <h3 className="text-xl font-bold mb-2">No Active Membership</h3>
                    <p className="mb-4">You currently don't have an active workspace plan. Choose a plan below to get started.</p>
                  </div>
                )}

                <div>
                  <h3 className="text-xl font-serif font-bold text-foreground mb-6">Available Plans</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {tiers?.map(tier => (
                      <div key={tier.id} className="border border-border/60 bg-card rounded-xl p-6 flex flex-col">
                        <div className="flex justify-between items-start mb-4">
                          <h4 className="text-lg font-bold">{tier.name}</h4>
                          <span className="font-serif font-bold text-xl">₦{tier.priceNgn.toLocaleString()}</span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-6 flex-1">{tier.description}</p>
                        <Button 
                          onClick={() => onSubscribe(tier.id)}
                          disabled={subscribe.isPending}
                          className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                        >
                          {subscribe.isPending ? "Processing..." : (membership?.tierId === tier.id ? "Renew Plan" : "Subscribe")}
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="bookings" className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                <div className="bg-card border border-border/60 rounded-2xl p-6 sm:p-8">
                  <h3 className="text-xl font-serif font-bold mb-6">Book a Workspace</h3>
                  {membership?.status !== 'active' ? (
                    <div className="p-4 bg-muted text-muted-foreground rounded-lg border border-border/50 text-sm">
                      You need an active membership to book workspaces. Please subscribe to a plan first.
                    </div>
                  ) : (
                    <form onSubmit={bookingForm.handleSubmit(onBook)} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Date</label>
                          <Input type="date" {...bookingForm.register("date")} min={new Date().toISOString().split('T')[0]} className="bg-background" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Time Slot</label>
                          <select {...bookingForm.register("slot")} className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                            <option value="morning">Morning (8am - 1pm)</option>
                            <option value="afternoon">Afternoon (1pm - 6pm)</option>
                            <option value="full_day">Full Day (8am - 6pm)</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Space</label>
                          <select {...bookingForm.register("space")} className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                            <option value="hot_desk">Hot Desk</option>
                            <option value="meeting_room">Meeting Room</option>
                            <option value="private_office">Private Office</option>
                          </select>
                        </div>
                      </div>
                      <Button type="submit" disabled={createBooking.isPending}>
                        {createBooking.isPending ? "Booking..." : "Confirm Booking"}
                      </Button>
                    </form>
                  )}
                </div>

                <div>
                  <h3 className="text-xl font-serif font-bold text-foreground mb-6">Your Upcoming Bookings</h3>
                  <div className="space-y-4">
                    {bookings?.length === 0 ? (
                      <p className="text-muted-foreground text-sm p-8 text-center border border-border/50 border-dashed rounded-xl bg-card">No bookings found.</p>
                    ) : (
                      bookings?.map(b => (
                        <div key={b.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-6 bg-card border border-border/60 rounded-xl">
                          <div className="flex items-center gap-4 mb-4 sm:mb-0">
                            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                              <MapPin className="w-6 h-6" />
                            </div>
                            <div>
                              <p className="font-medium text-foreground capitalize">{b.space.replace('_', ' ')}</p>
                              <p className="text-sm text-muted-foreground">
                                {new Date(b.date).toLocaleDateString()} • {b.slot.replace('_', ' ')}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${b.status === 'booked' ? 'bg-blue-100 text-blue-700' : b.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                              {b.status}
                            </span>
                            {b.status === 'booked' && (
                              <Button variant="ghost" size="sm" onClick={() => onCancelBooking(b.id)} className="text-destructive hover:bg-destructive/10">
                                Cancel
                              </Button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="payments" className="animate-in fade-in slide-in-from-bottom-4">
                <div className="bg-card border border-border/60 rounded-2xl overflow-hidden">
                  <div className="p-6 border-b border-border/50 bg-muted/30">
                    <h3 className="font-serif font-bold text-lg">Payment History</h3>
                  </div>
                  <div className="divide-y divide-border/50">
                    {payments?.length === 0 ? (
                      <div className="p-8 text-center text-muted-foreground text-sm">No payment history found.</div>
                    ) : (
                      payments?.map(p => (
                        <div key={p.id} className="p-6 flex items-center justify-between hover:bg-muted/30 transition-colors">
                          <div>
                            <p className="font-medium">{p.description}</p>
                            <p className="text-sm text-muted-foreground font-mono mt-1">{new Date(p.createdAt).toLocaleDateString()} • Ref: {p.reference}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-serif font-bold text-lg">₦{p.amountNgn.toLocaleString()}</p>
                            <p className={`text-xs font-medium uppercase tracking-wider ${p.status === 'success' ? 'text-green-600' : 'text-red-600'}`}>{p.status}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="profile" className="animate-in fade-in slide-in-from-bottom-4">
                <div className="bg-card border border-border/60 rounded-2xl p-6 sm:p-8">
                  <h3 className="text-xl font-serif font-bold mb-6">Profile Settings</h3>
                  <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-6 max-w-md">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Full Name</label>
                      <Input {...profileForm.register("name")} className="bg-background" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Email</label>
                      <Input value={user.email} disabled className="bg-muted text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">Email cannot be changed.</p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Phone</label>
                      <Input {...profileForm.register("phone")} className="bg-background" />
                    </div>
                    <Button type="submit" disabled={updateProfile.isPending}>
                      {updateProfile.isPending ? "Saving..." : "Save Changes"}
                    </Button>
                  </form>
                </div>
              </TabsContent>

            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}