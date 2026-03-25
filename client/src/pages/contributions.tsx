import { useState, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import {
  getChitGroups, getMembers, getContributions,
  saveContribution, updateContribution, deleteContribution
} from "@/lib/store";
import type { Contribution, InsertContribution } from "@shared/schema";
import { contributionSchema } from "@shared/schema";
import { Plus, Pencil, Trash2, CreditCard, CheckCircle2, Clock, AlertCircle, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

const statusConfig = {
  paid: { label: "Paid", icon: CheckCircle2, color: "text-green-600 border-green-200 bg-green-50 dark:bg-green-950/30 dark:border-green-800" },
  pending: { label: "Pending", icon: Clock, color: "text-yellow-600 border-yellow-200 bg-yellow-50 dark:bg-yellow-950/30 dark:border-yellow-800" },
  overdue: { label: "Overdue", icon: AlertCircle, color: "text-red-600 border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-800" },
};

function ContributionFormDialog({
  open, onClose, editContribution, onSave,
}: {
  open: boolean; onClose: () => void; editContribution?: Contribution | null; onSave: () => void;
}) {
  const { toast } = useToast();
  const groups = getChitGroups();
  const [selectedGroup, setSelectedGroup] = useState(editContribution?.chitGroupId || "");
  const groupMembers = getMembers(selectedGroup || undefined);
  const currentYear = new Date().getFullYear();

  const form = useForm<InsertContribution>({
    resolver: zodResolver(contributionSchema),
    defaultValues: editContribution
      ? {
          chitGroupId: editContribution.chitGroupId,
          memberId: editContribution.memberId,
          month: editContribution.month,
          year: editContribution.year,
          amount: editContribution.amount,
          paidDate: editContribution.paidDate || "",
          status: editContribution.status,
          notes: editContribution.notes || "",
        }
      : {
          chitGroupId: "",
          memberId: "",
          month: new Date().getMonth() + 1,
          year: currentYear,
          amount: 0,
          paidDate: "",
          status: "pending",
          notes: "",
        },
  });

  const watchGroup = form.watch("chitGroupId");
  const watchStatus = form.watch("status");

  const onSubmit = (data: InsertContribution) => {
    if (editContribution) {
      updateContribution(editContribution.id, data);
      toast({ title: "Contribution updated" });
    } else {
      saveContribution(data);
      toast({ title: "Contribution recorded" });
    }
    onSave();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{editContribution ? "Edit Contribution" : "Record Contribution"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="chitGroupId" render={({ field }) => (
              <FormItem>
                <FormLabel>Chit Group</FormLabel>
                <Select value={field.value} onValueChange={v => { field.onChange(v); setSelectedGroup(v); form.setValue("memberId", ""); }}>
                  <FormControl>
                    <SelectTrigger data-testid="select-contrib-group">
                      <SelectValue placeholder="Select group" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {groups.map(g => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="memberId" render={({ field }) => (
              <FormItem>
                <FormLabel>Member</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger data-testid="select-contrib-member">
                      <SelectValue placeholder="Select member" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {getMembers(watchGroup || undefined).map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <div className="grid grid-cols-3 gap-3">
              <FormField control={form.control} name="month" render={({ field }) => (
                <FormItem>
                  <FormLabel>Month</FormLabel>
                  <Select value={String(field.value)} onValueChange={v => field.onChange(+v)}>
                    <FormControl>
                      <SelectTrigger data-testid="select-month">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {MONTHS.map((m, i) => <SelectItem key={i+1} value={String(i+1)}>{m.slice(0,3)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="year" render={({ field }) => (
                <FormItem>
                  <FormLabel>Year</FormLabel>
                  <FormControl>
                    <Input type="number" data-testid="input-year"
                      {...field} onChange={e => field.onChange(+e.target.value)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="amount" render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount (₹)</FormLabel>
                  <FormControl>
                    <Input type="number" data-testid="input-amount"
                      {...field} onChange={e => field.onChange(+e.target.value)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger data-testid="select-contrib-status">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="paidDate" render={({ field }) => (
                <FormItem>
                  <FormLabel>Paid Date</FormLabel>
                  <FormControl>
                    <Input type="date" data-testid="input-paid-date"
                      disabled={watchStatus !== "paid"} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" data-testid="btn-save-contribution">{editContribution ? "Update" : "Record"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function Contributions() {
  const [contributions, setContributions] = useState(getContributions);
  const [search, setSearch] = useState("");
  const [filterGroup, setFilterGroup] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editContrib, setEditContrib] = useState<Contribution | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { toast } = useToast();
  const groups = getChitGroups();
  const members = getMembers();

  const refresh = useCallback(() => setContributions(getContributions()), []);

  const filtered = contributions.filter(c => {
    const member = members.find(m => m.id === c.memberId);
    const matchSearch = !search || member?.name.toLowerCase().includes(search.toLowerCase());
    const matchGroup = filterGroup === "all" || c.chitGroupId === filterGroup;
    const matchStatus = filterStatus === "all" || c.status === filterStatus;
    return matchSearch && matchGroup && matchStatus;
  }).sort((a, b) => {
    if (a.year !== b.year) return b.year - a.year;
    return b.month - a.month;
  });

  const summary = {
    paid: contributions.filter(c => c.status === "paid").reduce((s, c) => s + c.amount, 0),
    pending: contributions.filter(c => c.status === "pending").reduce((s, c) => s + c.amount, 0),
    overdue: contributions.filter(c => c.status === "overdue").reduce((s, c) => s + c.amount, 0),
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteContribution(deleteId);
    toast({ title: "Contribution deleted" });
    setDeleteId(null);
    refresh();
  };

  return (
    <div className="p-6 space-y-5 h-full overflow-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Contributions</h1>
          <p className="text-muted-foreground text-sm mt-1">Track all member payments</p>
        </div>
        <Button onClick={() => { setEditContrib(null); setShowForm(true); }} data-testid="btn-add-contribution">
          <Plus className="w-4 h-4 mr-2" /> Record Payment
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Collected", value: summary.paid, color: "text-green-600 dark:text-green-400", bg: "bg-green-50 dark:bg-green-950/30" },
          { label: "Pending", value: summary.pending, color: "text-yellow-600 dark:text-yellow-400", bg: "bg-yellow-50 dark:bg-yellow-950/30" },
          { label: "Overdue", value: summary.overdue, color: "text-red-600 dark:text-red-400", bg: "bg-red-50 dark:bg-red-950/30" },
        ].map(s => (
          <Card key={s.label} className="border-card-border shadow-sm">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground font-medium">{s.label}</p>
              <p className={cn("text-lg font-bold mt-1", s.color)} data-testid={`summary-${s.label.toLowerCase().replace(" ", "-")}`}>
                {formatCurrency(s.value)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-40">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search by member..." value={search}
            onChange={e => setSearch(e.target.value)} data-testid="input-search-contributions" />
        </div>
        <Select value={filterGroup} onValueChange={setFilterGroup}>
          <SelectTrigger className="w-44" data-testid="select-filter-contrib-group">
            <SelectValue placeholder="All groups" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Groups</SelectItem>
            {groups.map(g => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-36" data-testid="select-filter-status">
            <SelectValue placeholder="All status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="overdue">Overdue</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card className="border-card-border border-dashed">
          <CardContent className="p-12 text-center">
            <CreditCard className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <h3 className="font-medium text-foreground mb-1">No contributions found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {search || filterGroup !== "all" || filterStatus !== "all"
                ? "Try adjusting your filters"
                : "Record your first payment to get started"}
            </p>
            {!search && filterGroup === "all" && filterStatus === "all" && (
              <Button onClick={() => setShowForm(true)} data-testid="btn-record-first">
                <Plus className="w-4 h-4 mr-2" /> Record Payment
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map(contrib => {
            const member = members.find(m => m.id === contrib.memberId);
            const group = groups.find(g => g.id === contrib.chitGroupId);
            const status = statusConfig[contrib.status];
            const StatusIcon = status.icon;

            return (
              <Card key={contrib.id} className="border-card-border shadow-sm" data-testid={`card-contrib-${contrib.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                        <CreditCard className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium text-sm text-foreground truncate">{member?.name || "Unknown"}</p>
                          {group && <Badge variant="outline" className="text-xs">{group.name}</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {MONTHS[contrib.month - 1]} {contrib.year}
                          {contrib.paidDate && ` • Paid on ${new Date(contrib.paidDate).toLocaleDateString("en-IN")}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0">
                      <p className="font-semibold text-sm text-foreground">{formatCurrency(contrib.amount)}</p>
                      <Badge variant="outline" className={cn("text-xs", status.color)}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {status.label}
                      </Badge>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost"
                          onClick={() => { setEditContrib(contrib); setShowForm(true); }}
                          data-testid={`btn-edit-contrib-${contrib.id}`}>
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button size="icon" variant="ghost" className="text-destructive"
                          onClick={() => setDeleteId(contrib.id)}
                          data-testid={`btn-delete-contrib-${contrib.id}`}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <ContributionFormDialog
        open={showForm}
        onClose={() => setShowForm(false)}
        editContribution={editContrib}
        onSave={refresh}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Contribution?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete this contribution record.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
