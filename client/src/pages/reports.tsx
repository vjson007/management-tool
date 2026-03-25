import { useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getChitGroups, getMembers, getContributions, getAuctions
} from "@/lib/store";
import {
  exportGroupsCSV, exportMembersCSV, exportContributionsCSV, exportAuctionsCSV,
  exportAllDataJSON, importDataFromJSON
} from "@/lib/export";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";
import { TrendingUp, IndianRupee, Users, Wallet, Trophy, Download, Upload, FileSpreadsheet, Database } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

const CHART_COLORS = ["hsl(214,89%,52%)", "hsl(142,71%,45%)", "hsl(38,92%,50%)", "hsl(280,65%,55%)", "hsl(0,84%,55%)"];

export default function Reports() {
  const { toast } = useToast();
  const importRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);

  const groups = getChitGroups();
  const members = getMembers();
  const contributions = getContributions();
  const auctions = getAuctions();

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    const result = await importDataFromJSON(file);
    setImporting(false);
    if (result.success) {
      toast({ title: "Data restored successfully", description: result.message });
      setTimeout(() => window.location.reload(), 1000);
    } else {
      toast({ title: "Import failed", description: result.message, variant: "destructive" });
    }
    if (importRef.current) importRef.current.value = "";
  };

  const groupStats = useMemo(() => {
    return groups.map(group => {
      const groupMembers = members.filter(m => m.chitGroupId === group.id);
      const groupContribs = contributions.filter(c => c.chitGroupId === group.id);
      const paid = groupContribs.filter(c => c.status === "paid").reduce((s, c) => s + c.amount, 0);
      const pending = groupContribs.filter(c => c.status !== "paid").reduce((s, c) => s + c.amount, 0);
      const auctionCount = auctions.filter(a => a.chitGroupId === group.id).length;
      const progress = group.totalAmount > 0 ? Math.min((paid / group.totalAmount) * 100, 100) : 0;
      return { ...group, memberCount: groupMembers.length, paid, pending, auctionCount, progress };
    });
  }, [groups, members, contributions, auctions]);

  const monthlyData = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return MONTHS.map((month, idx) => {
      const collected = contributions
        .filter(c => c.month === idx + 1 && c.year === currentYear && c.status === "paid")
        .reduce((s, c) => s + c.amount, 0);
      const pending = contributions
        .filter(c => c.month === idx + 1 && c.year === currentYear && c.status !== "paid")
        .reduce((s, c) => s + c.amount, 0);
      return { month, collected, pending };
    });
  }, [contributions]);

  const paymentStatusData = useMemo(() => {
    const paid = contributions.filter(c => c.status === "paid").length;
    const pending = contributions.filter(c => c.status === "pending").length;
    const overdue = contributions.filter(c => c.status === "overdue").length;
    return [
      { name: "Paid", value: paid, color: "hsl(142,71%,45%)" },
      { name: "Pending", value: pending, color: "hsl(38,92%,50%)" },
      { name: "Overdue", value: overdue, color: "hsl(0,84%,55%)" },
    ].filter(d => d.value > 0);
  }, [contributions]);

  const topContributors = useMemo(() => {
    const memberTotals = members.map(m => {
      const total = contributions
        .filter(c => c.memberId === m.id && c.status === "paid")
        .reduce((s, c) => s + c.amount, 0);
      return { ...m, total };
    }).sort((a, b) => b.total - a.total).slice(0, 5);
    return memberTotals;
  }, [members, contributions]);

  const auctionWinners = useMemo(() => {
    const winnerMap: Record<string, number> = {};
    auctions.forEach(a => {
      winnerMap[a.winnerId] = (winnerMap[a.winnerId] || 0) + 1;
    });
    return Object.entries(winnerMap)
      .map(([id, count]) => ({ member: members.find(m => m.id === id), count }))
      .filter(w => w.member)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [auctions, members]);

  const overallStats = useMemo(() => ({
    totalCollected: contributions.filter(c => c.status === "paid").reduce((s, c) => s + c.amount, 0),
    totalPending: contributions.filter(c => c.status !== "paid").reduce((s, c) => s + c.amount, 0),
    totalDisbursed: auctions.reduce((s, a) => s + a.amountReceived, 0),
    activeGroups: groups.filter(g => g.status === "active").length,
    totalMembers: members.filter(m => m.status === "active").length,
    totalAuctions: auctions.length,
  }), [contributions, auctions, groups, members]);

  return (
    <div className="p-6 space-y-6 h-full overflow-auto">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reports</h1>
          <p className="text-muted-foreground text-sm mt-1">Financial overview and analytics</p>
        </div>
      </div>

      {/* Export & Backup */}
      <Card className="border-card-border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Download className="w-4 h-4 text-primary" />
            Export & Backup
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <Button
              variant="outline"
              size="sm"
              className="flex flex-col h-auto py-3 gap-1.5"
              onClick={exportContributionsCSV}
              data-testid="btn-export-contributions"
            >
              <FileSpreadsheet className="w-4 h-4 text-green-600 dark:text-green-400" />
              <span className="text-xs">Contributions</span>
              <span className="text-[10px] text-muted-foreground">CSV</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              className="flex flex-col h-auto py-3 gap-1.5"
              onClick={exportMembersCSV}
              data-testid="btn-export-members"
            >
              <FileSpreadsheet className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span className="text-xs">Members</span>
              <span className="text-[10px] text-muted-foreground">CSV</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              className="flex flex-col h-auto py-3 gap-1.5"
              onClick={exportGroupsCSV}
              data-testid="btn-export-groups"
            >
              <FileSpreadsheet className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span className="text-xs">Chit Groups</span>
              <span className="text-[10px] text-muted-foreground">CSV</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              className="flex flex-col h-auto py-3 gap-1.5"
              onClick={exportAuctionsCSV}
              data-testid="btn-export-auctions"
            >
              <FileSpreadsheet className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              <span className="text-xs">Auctions</span>
              <span className="text-[10px] text-muted-foreground">CSV</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              className="flex flex-col h-auto py-3 gap-1.5"
              onClick={exportAllDataJSON}
              data-testid="btn-export-backup"
            >
              <Database className="w-4 h-4 text-primary" />
              <span className="text-xs">Full Backup</span>
              <span className="text-[10px] text-muted-foreground">JSON</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              className="flex flex-col h-auto py-3 gap-1.5"
              onClick={() => importRef.current?.click()}
              disabled={importing}
              data-testid="btn-import-backup"
            >
              <Upload className="w-4 h-4 text-muted-foreground" />
              <span className="text-xs">{importing ? "Restoring…" : "Restore"}</span>
              <span className="text-[10px] text-muted-foreground">JSON</span>
            </Button>
          </div>

          <p className="text-[11px] text-muted-foreground mt-3">
            CSV files open in Excel, Google Sheets, or any spreadsheet app. Use Full Backup to save all data and Restore to load it back.
          </p>

          <input
            ref={importRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleImport}
            data-testid="input-import-file"
          />
        </CardContent>
      </Card>

      {/* Summary Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Active Groups", value: overallStats.activeGroups, icon: Wallet, color: "text-primary" },
          { label: "Total Members", value: overallStats.totalMembers, icon: Users, color: "text-green-600 dark:text-green-400" },
          { label: "Total Auctions", value: overallStats.totalAuctions, icon: Trophy, color: "text-purple-600 dark:text-purple-400" },
        ].map(stat => (
          <Card key={stat.label} className="border-card-border shadow-sm col-span-1">
            <CardContent className="p-3">
              <stat.icon className={`w-4 h-4 mb-1 ${stat.color}`} />
              <p className="text-lg font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
        {[
          { label: "Collected", value: formatCurrency(overallStats.totalCollected), color: "text-green-600 dark:text-green-400" },
          { label: "Pending", value: formatCurrency(overallStats.totalPending), color: "text-yellow-600 dark:text-yellow-400" },
          { label: "Disbursed", value: formatCurrency(overallStats.totalDisbursed), color: "text-primary" },
        ].map(stat => (
          <Card key={stat.label} className="border-card-border shadow-sm col-span-1">
            <CardContent className="p-3">
              <IndianRupee className="w-4 h-4 mb-1 text-muted-foreground" />
              <p className={`text-sm font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Collection Chart */}
        <Card className="border-card-border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Monthly Collection ({new Date().getFullYear()})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px",
                    fontSize: 12,
                  }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Bar dataKey="collected" name="Collected" fill={CHART_COLORS[0]} radius={[3, 3, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill={CHART_COLORS[2]} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Payment Status Pie */}
        <Card className="border-card-border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Payment Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {paymentStatusData.length === 0 ? (
              <div className="h-[220px] flex items-center justify-center text-muted-foreground text-sm">
                No payment data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={paymentStatusData} cx="50%" cy="50%" outerRadius={80}
                    dataKey="value" nameKey="name" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false} fontSize={11}>
                    {paymentStatusData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Group Performance */}
        <Card className="border-card-border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Group Performance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {groupStats.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No groups yet</p>
            ) : groupStats.map(group => (
              <div key={group.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-medium text-foreground truncate">{group.name}</span>
                    <Badge variant="outline" className="text-xs flex-shrink-0">{group.memberCount} members</Badge>
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">{Math.round(group.progress)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5">
                  <div
                    className="bg-primary rounded-full h-1.5 transition-all"
                    style={{ width: `${group.progress}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{formatCurrency(group.paid)} collected</span>
                  <span>{formatCurrency(group.totalAmount)} total</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top Contributors */}
        <Card className="border-card-border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Top Contributors</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {topContributors.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No contributions yet</p>
            ) : topContributors.map((member, idx) => {
              const group = groups.find(g => g.id === member.chitGroupId);
              return (
                <div key={member.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-5 text-xs font-bold text-muted-foreground">{idx + 1}.</span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{member.name}</p>
                      {group && <p className="text-xs text-muted-foreground truncate">{group.name}</p>}
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-foreground flex-shrink-0">{formatCurrency(member.total)}</p>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
