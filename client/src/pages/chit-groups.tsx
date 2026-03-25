import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  getChitGroups, saveChitGroup, updateChitGroup, deleteChitGroup,
  getMembers, getContributions, getAuctions
} from "@/lib/store";
import type { ChitGroup, InsertChitGroup } from "@shared/schema";
import { chitGroupSchema } from "@shared/schema";
import { Plus, Pencil, Trash2, Wallet, Users, IndianRupee, Calendar, Search } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

const statusColors: Record<string, string> = {
  active: "text-green-600 border-green-200 bg-green-50 dark:bg-green-950/30 dark:border-green-800",
  completed: "text-blue-600 border-blue-200 bg-blue-50 dark:bg-blue-950/30 dark:border-blue-800",
  pending: "text-yellow-600 border-yellow-200 bg-yellow-50 dark:bg-yellow-950/30 dark:border-yellow-800",
};

function GroupFormDialog({
  open,
  onClose,
  editGroup,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  editGroup?: ChitGroup | null;
  onSave: () => void;
}) {
  const { toast } = useToast();
  const form = useForm<InsertChitGroup>({
    resolver: zodResolver(chitGroupSchema),
    defaultValues: editGroup
      ? {
          name: editGroup.name,
          totalAmount: editGroup.totalAmount,
          monthlyContribution: editGroup.monthlyContribution,
          duration: editGroup.duration,
          startDate: editGroup.startDate,
          status: editGroup.status,
          description: editGroup.description || "",
        }
      : {
          name: "",
          totalAmount: 0,
          monthlyContribution: 0,
          duration: 12,
          startDate: new Date().toISOString().split("T")[0],
          status: "pending",
          description: "",
        },
  });

  const onSubmit = (data: InsertChitGroup) => {
    if (editGroup) {
      updateChitGroup(editGroup.id, data);
      toast({ title: "Group updated successfully" });
    } else {
      saveChitGroup(data);
      toast({ title: "Chit group created successfully" });
    }
    onSave();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{editGroup ? "Edit Chit Group" : "Create Chit Group"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="name" render={({ field }) => (
              <FormItem>
                <FormLabel>Group Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Lakshmi Chit Fund" data-testid="input-group-name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <div className="grid grid-cols-2 gap-3">
              <FormField control={form.control} name="totalAmount" render={({ field }) => (
                <FormItem>
                  <FormLabel>Total Amount (₹)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="120000" data-testid="input-total-amount"
                      {...field} onChange={e => field.onChange(+e.target.value)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="monthlyContribution" render={({ field }) => (
                <FormItem>
                  <FormLabel>Monthly (₹)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="10000" data-testid="input-monthly-contribution"
                      {...field} onChange={e => field.onChange(+e.target.value)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField control={form.control} name="duration" render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration (months)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="12" data-testid="input-duration"
                      {...field} onChange={e => field.onChange(+e.target.value)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="startDate" render={({ field }) => (
                <FormItem>
                  <FormLabel>Start Date</FormLabel>
                  <FormControl>
                    <Input type="date" data-testid="input-start-date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <FormField control={form.control} name="status" render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger data-testid="select-status">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem>
                <FormLabel>Description (optional)</FormLabel>
                <FormControl>
                  <Textarea placeholder="Brief description of this chit group" data-testid="input-description"
                    className="resize-none" rows={2} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} data-testid="btn-cancel">Cancel</Button>
              <Button type="submit" data-testid="btn-save-group">{editGroup ? "Update" : "Create"} Group</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function ChitGroups() {
  const [groups, setGroups] = useState(getChitGroups);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editGroup, setEditGroup] = useState<ChitGroup | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { toast } = useToast();

  const refresh = useCallback(() => setGroups(getChitGroups()), []);

  const filtered = groups.filter(g =>
    g.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = () => {
    if (!deleteId) return;
    deleteChitGroup(deleteId);
    toast({ title: "Chit group deleted" });
    setDeleteId(null);
    refresh();
  };

  return (
    <div className="p-6 space-y-5 h-full overflow-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Chit Groups</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage all your chitfund groups</p>
        </div>
        <Button onClick={() => { setEditGroup(null); setShowForm(true); }} data-testid="btn-add-group">
          <Plus className="w-4 h-4 mr-2" /> Add Group
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search groups..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          data-testid="input-search-groups"
        />
      </div>

      {filtered.length === 0 ? (
        <Card className="border-card-border border-dashed">
          <CardContent className="p-12 text-center">
            <Wallet className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <h3 className="font-medium text-foreground mb-1">No chit groups found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {search ? "No groups match your search" : "Create your first chit group to get started"}
            </p>
            {!search && (
              <Button onClick={() => setShowForm(true)} data-testid="btn-create-group-empty">
                <Plus className="w-4 h-4 mr-2" /> Create Group
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(group => {
            const memberCount = getMembers(group.id).length;
            const contribs = getContributions(group.id).filter(c => c.status === "paid");
            const totalCollected = contribs.reduce((s, c) => s + c.amount, 0);
            const progress = group.totalAmount > 0 ? Math.min((totalCollected / group.totalAmount) * 100, 100) : 0;
            const auctionCount = getAuctions(group.id).length;

            return (
              <Card key={group.id} className="border-card-border shadow-sm" data-testid={`card-group-${group.id}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <CardTitle className="text-base truncate">{group.name}</CardTitle>
                      {group.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{group.description}</p>
                      )}
                    </div>
                    <Badge variant="outline" className={`text-xs flex-shrink-0 ${statusColors[group.status]}`}>
                      {group.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <IndianRupee className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs text-muted-foreground">Total</p>
                        <p className="text-sm font-semibold truncate">{formatCurrency(group.totalAmount)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Duration</p>
                        <p className="text-sm font-semibold">{group.duration} months</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Members</p>
                        <p className="text-sm font-semibold">{memberCount}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Wallet className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Monthly</p>
                        <p className="text-sm font-semibold">{formatCurrency(group.monthlyContribution)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Collected</span>
                      <span>{Math.round(progress)}%</span>
                    </div>
                    <Progress value={progress} className="h-1.5" />
                    <p className="text-xs text-muted-foreground">{formatCurrency(totalCollected)} of {formatCurrency(group.totalAmount)}</p>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-border">
                    <p className="text-xs text-muted-foreground">{auctionCount} auctions held</p>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" onClick={() => { setEditGroup(group); setShowForm(true); }}
                        data-testid={`btn-edit-group-${group.id}`}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button size="icon" variant="ghost" className="text-destructive"
                        onClick={() => setDeleteId(group.id)} data-testid={`btn-delete-group-${group.id}`}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <GroupFormDialog
        open={showForm}
        onClose={() => setShowForm(false)}
        editGroup={editGroup}
        onSave={refresh}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Chit Group?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the group along with all its members, contributions, and auctions. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="btn-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground" data-testid="btn-confirm-delete">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
