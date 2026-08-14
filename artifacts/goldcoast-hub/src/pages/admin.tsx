import { useGetCurrentUser, useGetAdminStats, useListMembers, useUpdateMemberStatus, useListAllPayments, useListNewsletterSubscribers } from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, CreditCard, Mail, Settings, Activity, FileText, Download, ClipboardList, Ticket, Layers } from "lucide-react";
import { SummitApplicantsTab, SponsorCodesTab, CohortsTab } from "@/components/admin-summit";
import { useLocation } from "wouter";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function Admin() {
  const { data: user, isLoading: isUserLoading } = useGetCurrentUser();
  const [, setLocation] = useLocation();

  if (isUserLoading) return null;
  if (!user || user.role !== 'admin') {
    setLocation("/");
    return null;
  }

  return (
    <div className="flex flex-col w-full bg-muted/10 min-h-screen">
      <div className="bg-primary text-primary-foreground pt-20 pb-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 mb-2">
            <span className="bg-accent text-accent-foreground text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">Admin</span>
          </div>
          <h1 className="text-3xl font-serif font-bold">Command Center</h1>
          <p className="text-primary-foreground/80">Manage members, payments, and platform content.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="bg-card border border-border/50 p-1 mb-8 w-full justify-start overflow-x-auto flex-nowrap h-auto py-2">
            <TabsTrigger value="overview" className="gap-2 whitespace-nowrap"><Activity className="w-4 h-4" /> Overview</TabsTrigger>
            <TabsTrigger value="members" className="gap-2 whitespace-nowrap"><Users className="w-4 h-4" /> Members</TabsTrigger>
            <TabsTrigger value="payments" className="gap-2 whitespace-nowrap"><CreditCard className="w-4 h-4" /> Payments</TabsTrigger>
            <TabsTrigger value="newsletter" className="gap-2 whitespace-nowrap"><Mail className="w-4 h-4" /> Newsletter</TabsTrigger>
            <TabsTrigger value="content" className="gap-2 whitespace-nowrap"><FileText className="w-4 h-4" /> Content Mgt</TabsTrigger>
            <TabsTrigger value="applications" className="gap-2 whitespace-nowrap"><ClipboardList className="w-4 h-4" /> Summit Applications</TabsTrigger>
            <TabsTrigger value="sponsor-codes" className="gap-2 whitespace-nowrap"><Ticket className="w-4 h-4" /> Sponsor Codes</TabsTrigger>
            <TabsTrigger value="cohorts" className="gap-2 whitespace-nowrap"><Layers className="w-4 h-4" /> Cohorts</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <OverviewTab />
          </TabsContent>

          <TabsContent value="members">
            <MembersTab />
          </TabsContent>

          <TabsContent value="payments">
            <PaymentsTab />
          </TabsContent>

          <TabsContent value="newsletter">
            <NewsletterTab />
          </TabsContent>

          <TabsContent value="content">
            <div className="bg-card border border-border/60 rounded-xl p-8 text-center text-muted-foreground">
              <Settings className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>Content Management (News, Partners, Products) connects here.</p>
              <p className="text-sm mt-2">API endpoints exist, build forms similarly to Contact.</p>
            </div>
          </TabsContent>

          <TabsContent value="applications">
            <SummitApplicantsTab />
          </TabsContent>

          <TabsContent value="sponsor-codes">
            <SponsorCodesTab />
          </TabsContent>

          <TabsContent value="cohorts">
            <CohortsTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function OverviewTab() {
  const { data: stats } = useGetAdminStats();

  if (!stats) return <div className="p-8 text-center">Loading stats...</div>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard title="Total Revenue" value={`₦${stats.revenueNgn.toLocaleString()}`} />
      <StatCard title="Active Members" value={stats.activeMembers} subtitle={`out of ${stats.totalMembers} total`} />
      <StatCard title="Upcoming Bookings" value={stats.upcomingBookings} />
      <StatCard title="Newsletter Subs" value={stats.newsletterSubscribers} />
    </div>
  );
}

function StatCard({ title, value, subtitle }: { title: string, value: string | number, subtitle?: string }) {
  return (
    <div className="bg-card border border-border/60 rounded-2xl p-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-2">{title}</h3>
      <p className="text-3xl font-serif font-bold text-foreground">{value}</p>
      {subtitle && <p className="text-xs text-muted-foreground mt-2">{subtitle}</p>}
    </div>
  );
}

function MembersTab() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("none");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const updateStatus = useUpdateMemberStatus();

  const { data: members, isLoading } = useListMembers({
    q: search || undefined,
    status: status !== "none" ? (status as "active" | "pending" | "suspended" | "expired") : undefined,
  });

  const handleExport = () => {
    if (!members) return;
    const csvRows = [
      ["ID", "Name", "Email", "Phone", "Membership ID", "Tier", "Status", "Joined"],
      ...members.map(m => [
        m.id, 
        `"${m.name}"`, 
        m.email, 
        m.phone, 
        m.membershipId || "N/A", 
        m.tierName || "N/A", 
        m.status, 
        new Date(m.createdAt).toLocaleDateString()
      ])
    ];
    const csvContent = "data:text/csv;charset=utf-8," + csvRows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `gth-members-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleStatusChange = (userId: number, newStatus: any) => {
    updateStatus.mutate({ id: userId, data: { status: newStatus } }, {
      onSuccess: () => {
        toast({ title: "Status updated" });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/members"] });
      }
    });
  };

  return (
    <div className="bg-card border border-border/60 rounded-2xl overflow-hidden flex flex-col">
      <div className="p-4 border-b border-border/50 bg-muted/30 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex gap-4 w-full sm:w-auto">
          <Input 
            placeholder="Search members..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-64 bg-background"
          />
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[140px] bg-background">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" size="sm" onClick={handleExport} className="w-full sm:w-auto shrink-0">
          <Download className="w-4 h-4 mr-2" /> Export CSV
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/20 border-b border-border/50">
            <tr>
              <th className="px-6 py-4 font-medium">Member</th>
              <th className="px-6 py-4 font-medium">Contact</th>
              <th className="px-6 py-4 font-medium">Membership</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {isLoading ? (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">Loading...</td></tr>
            ) : members?.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">No members found.</td></tr>
            ) : (
              members?.map(m => (
                <tr key={m.id} className="hover:bg-muted/10 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-foreground">{m.name}</p>
                    <p className="text-xs text-muted-foreground font-mono mt-0.5">Joined {new Date(m.createdAt).toLocaleDateString()}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p>{m.email}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{m.phone}</p>
                  </td>
                  <td className="px-6 py-4">
                    {m.membershipId ? (
                      <>
                        <p className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded inline-block">{m.membershipId}</p>
                        <p className="text-xs mt-1">{m.tierName}</p>
                      </>
                    ) : (
                      <span className="text-muted-foreground text-xs italic">None</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${
                      m.status === 'active' ? 'bg-green-100 text-green-700' : 
                      m.status === 'suspended' ? 'bg-red-100 text-red-700' : 
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {m.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {m.membershipId && (
                      <Select 
                        defaultValue={m.status} 
                        onValueChange={(v) => handleStatusChange(m.id, v)}
                      >
                        <SelectTrigger className="w-[110px] h-8 text-xs inline-flex">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="suspended">Suspend</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PaymentsTab() {
  const { data: payments, isLoading } = useListAllPayments();

  return (
    <div className="bg-card border border-border/60 rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/20 border-b border-border/50">
            <tr>
              <th className="px-6 py-4 font-medium">Date / Ref</th>
              <th className="px-6 py-4 font-medium">Member</th>
              <th className="px-6 py-4 font-medium">Description</th>
              <th className="px-6 py-4 font-medium text-right">Amount (₦)</th>
              <th className="px-6 py-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {isLoading ? (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">Loading...</td></tr>
            ) : payments?.map(p => (
              <tr key={p.id} className="hover:bg-muted/10 transition-colors">
                <td className="px-6 py-4">
                  <p>{new Date(p.createdAt).toLocaleDateString()}</p>
                  <p className="text-xs text-muted-foreground font-mono mt-0.5">{p.reference}</p>
                </td>
                <td className="px-6 py-4 font-medium">{p.userName || `User #${p.userId}`}</td>
                <td className="px-6 py-4">{p.description}</td>
                <td className="px-6 py-4 text-right font-mono font-medium">{p.amountNgn.toLocaleString()}</td>
                <td className="px-6 py-4">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium uppercase tracking-wider ${
                    p.status === 'success' ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'
                  }`}>
                    {p.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function NewsletterTab() {
  const { data: subs, isLoading } = useListNewsletterSubscribers();

  return (
    <div className="bg-card border border-border/60 rounded-2xl overflow-hidden max-w-2xl">
      <div className="p-4 border-b border-border/50 bg-muted/30">
        <h3 className="font-serif font-bold">Subscriber List</h3>
      </div>
      <div className="divide-y divide-border/30">
        {isLoading ? (
          <div className="p-6 text-center">Loading...</div>
        ) : subs?.length === 0 ? (
          <div className="p-6 text-center">No subscribers yet.</div>
        ) : subs?.map(s => (
          <div key={s.id} className="p-4 flex items-center justify-between">
            <div>
              <p className="font-medium">{s.email}</p>
              {s.name && <p className="text-sm text-muted-foreground">{s.name}</p>}
            </div>
            <p className="text-xs text-muted-foreground font-mono">
              {new Date(s.createdAt).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}