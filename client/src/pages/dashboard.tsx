import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import {
  getChitGroups,
  getMembers,
  getContributions,
  getAuctions,
} from "@/lib/store";
import {
  IndianRupee,
  Users,
  Wallet,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  Gavel,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getMonthName(month: number) {
  return new Date(2000, month - 1).toLocaleString("default", { month: "long" });
}

export default function Dashboard() {
  const groups = getChitGroups();
  const members = getMembers();
  const contributions = getContributions();
  const auctions = getAuctions();

  const stats = useMemo(() => {
    const activeGroups = groups.filter(g => g.status === "active").length;
    const totalMembers = members.filter(m => m.status === "active").length;
    const totalCollected = contributions
      .filter(c => c.status === "paid")
      .reduce((sum, c) => sum + c.amount, 0);
    const pendingAmount = contributions
      .filter(c => c.status === "pending" || c.status === "overdue")
      .reduce((sum, c) => sum + c.amount, 0);
    const overdueCount = contributions.filter(c => c.status === "overdue").length;
    const totalDisbursed = auctions.reduce((sum, a) => sum + a.amountReceived, 0);
    return { activeGroups, totalMembers, totalCollected, pendingAmount, overdueCount, totalDisbursed };
  }, [groups, members, contributions, auctions]);

  const recentContributions = useMemo(() => {
    return contributions
      .filter(c => c.status === "paid")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [contributions]);

  const recentAuctions = useMemo(() => {
    return auctions
      .sort((a, b) => new Date(b.auctionDate).getTime() - new Date(a.auctionDate).getTime())
      .slice(0, 3);
  }, [auctions]);

  return (
    <div className="p-6 space-y-6 h-full overflow-auto">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Overview of your chitfund management</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-card-border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Active Groups</p>
                <p className="text-2xl font-bold mt-1 text-foreground" data-testid="stat-active-groups">{stats.activeGroups}</p>
              </div>
              <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Wallet className="w-4 h-4 text-primary" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">{groups.length} total groups</p>
          </CardContent>
        </Card>

        <Card className="border-card-border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Members</p>
                <p className="text-2xl font-bold mt-1 text-foreground" data-testid="stat-members">{stats.totalMembers}</p>
              </div>
              <div className="w-9 h-9 rounded-md bg-green-500/10 flex items-center justify-center flex-shrink-0">
                <Users className="w-4 h-4 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Active participants</p>
          </CardContent>
        </Card>

        <Card className="border-card-border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Collected</p>
                <p className="text-xl font-bold mt-1 text-foreground" data-testid="stat-collected">{formatCurrency(stats.totalCollected)}</p>
              </div>
              <div className="w-9 h-9 rounded-md bg-chart-1/10 flex items-center justify-center flex-shrink-0">
                <IndianRupee className="w-4 h-4 text-primary" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Total payments received</p>
          </CardContent>
        </Card>

        <Card className="border-card-border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Pending</p>
                <p className="text-xl font-bold mt-1 text-destructive" data-testid="stat-pending">{formatCurrency(stats.pendingAmount)}</p>
              </div>
              <div className="w-9 h-9 rounded-md bg-destructive/10 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-4 h-4 text-destructive" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">{stats.overdueCount} overdue payments</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Chit Groups */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-foreground">Active Chit Groups</h2>
            <Link href="/chit-groups">
              <Button variant="ghost" size="sm" className="text-primary gap-1" data-testid="link-all-groups">
                View all <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>

          {groups.filter(g => g.status === "active").length === 0 ? (
            <Card className="border-card-border border-dashed">
              <CardContent className="p-8 text-center">
                <Wallet className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No active chit groups yet</p>
                <Link href="/chit-groups">
                  <Button size="sm" className="mt-3" data-testid="btn-create-first-group">Create your first group</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {groups.filter(g => g.status === "active").map(group => {
                const groupMembers = members.filter(m => m.chitGroupId === group.id);
                const groupContribs = contributions.filter(c => c.chitGroupId === group.id && c.status === "paid");
                const totalExpected = groupMembers.length * group.monthlyContribution;
                const totalCollected = groupContribs.reduce((s, c) => s + c.amount, 0);
                const progress = totalExpected > 0 ? Math.min((totalCollected / (group.totalAmount)) * 100, 100) : 0;
                const groupAuctions = auctions.filter(a => a.chitGroupId === group.id);

                return (
                  <Card key={group.id} className="border-card-border shadow-sm" data-testid={`card-group-${group.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-sm text-foreground truncate">{group.name}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5">{group.duration} months • Started {new Date(group.startDate).toLocaleDateString("en-IN")}</p>
                        </div>
                        <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50 dark:bg-green-950/30 dark:border-green-800 flex-shrink-0 text-xs">
                          Active
                        </Badge>
                      </div>

                      <div className="grid grid-cols-3 gap-3 mb-3">
                        <div>
                          <p className="text-xs text-muted-foreground">Total Value</p>
                          <p className="text-sm font-semibold text-foreground">{formatCurrency(group.totalAmount)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Monthly</p>
                          <p className="text-sm font-semibold text-foreground">{formatCurrency(group.monthlyContribution)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Members</p>
                          <p className="text-sm font-semibold text-foreground">{groupMembers.length}</p>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Collection progress</span>
                          <span>{formatCurrency(totalCollected)} of {formatCurrency(group.totalAmount)}</span>
                        </div>
                        <Progress value={progress} className="h-1.5" />
                      </div>

                      <div className="flex gap-3 mt-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Gavel className="w-3 h-3" />
                          {groupAuctions.length} auctions
                        </span>
                        <span className="flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" />
                          {formatCurrency(totalCollected)} collected
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Recent Auctions */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-foreground">Recent Auctions</h2>
              <Link href="/auctions">
                <Button variant="ghost" size="sm" className="text-primary gap-1" data-testid="link-all-auctions">
                  <ArrowRight className="w-3 h-3" />
                </Button>
              </Link>
            </div>
            <div className="space-y-2">
              {recentAuctions.length === 0 ? (
                <Card className="border-card-border border-dashed">
                  <CardContent className="p-4 text-center">
                    <Gavel className="w-6 h-6 text-muted-foreground mx-auto mb-1" />
                    <p className="text-xs text-muted-foreground">No auctions yet</p>
                  </CardContent>
                </Card>
              ) : recentAuctions.map(auction => {
                const winner = members.find(m => m.id === auction.winnerId);
                const group = groups.find(g => g.id === auction.chitGroupId);
                return (
                  <Card key={auction.id} className="border-card-border" data-testid={`card-auction-${auction.id}`}>
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-foreground truncate">{winner?.name || "Unknown"}</p>
                          <p className="text-xs text-muted-foreground">{getMonthName(auction.month)} {auction.year}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-xs font-semibold text-green-600 dark:text-green-400">{formatCurrency(auction.amountReceived)}</p>
                          <p className="text-xs text-muted-foreground">{group?.name?.split(" ")[0]}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Payment Status */}
          <div>
            <h2 className="font-semibold text-foreground mb-3">Payment Status</h2>
            <Card className="border-card-border shadow-sm">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-foreground">Paid</span>
                  </div>
                  <span className="text-sm font-semibold text-foreground" data-testid="count-paid">
                    {contributions.filter(c => c.status === "paid").length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm text-foreground">Pending</span>
                  </div>
                  <span className="text-sm font-semibold text-foreground" data-testid="count-pending">
                    {contributions.filter(c => c.status === "pending").length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-destructive" />
                    <span className="text-sm text-foreground">Overdue</span>
                  </div>
                  <span className="text-sm font-semibold text-destructive" data-testid="count-overdue">
                    {contributions.filter(c => c.status === "overdue").length}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
