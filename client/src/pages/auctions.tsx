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
  getChitGroups, getMembers, getAuctions, saveAuction, updateAuction, deleteAuction
} from "@/lib/store";
import type { Auction, InsertAuction } from "@shared/schema";
import { auctionSchema } from "@shared/schema";
import { Plus, Pencil, Trash2, Gavel, Trophy, IndianRupee, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

function AuctionFormDialog({
  open, onClose, editAuction, onSave,
}: {
  open: boolean; onClose: () => void; editAuction?: Auction | null; onSave: () => void;
}) {
  const { toast } = useToast();
  const groups = getChitGroups();
  const [selectedGroup, setSelectedGroup] = useState(editAuction?.chitGroupId || "");
  const currentYear = new Date().getFullYear();

  const form = useForm<InsertAuction>({
    resolver: zodResolver(auctionSchema),
    defaultValues: editAuction
      ? {
          chitGroupId: editAuction.chitGroupId,
          winnerId: editAuction.winnerId,
          month: editAuction.month,
          year: editAuction.year,
          auctionDate: editAuction.auctionDate,
          totalPot: editAuction.totalPot,
          winningBid: editAuction.winningBid,
          amountReceived: editAuction.amountReceived,
          notes: editAuction.notes || "",
        }
      : {
          chitGroupId: "",
          winnerId: "",
          month: new Date().getMonth() + 1,
          year: currentYear,
          auctionDate: new Date().toISOString().split("T")[0],
          totalPot: 0,
          winningBid: 0,
          amountReceived: 0,
          notes: "",
        },
  });

  const watchGroup = form.watch("chitGroupId");

  const onSubmit = (data: InsertAuction) => {
    if (editAuction) {
      updateAuction(editAuction.id, data);
      toast({ title: "Auction updated" });
    } else {
      saveAuction(data);
      toast({ title: "Auction recorded" });
    }
    onSave();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{editAuction ? "Edit Auction" : "Record Auction"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="chitGroupId" render={({ field }) => (
              <FormItem>
                <FormLabel>Chit Group</FormLabel>
                <Select value={field.value} onValueChange={v => { field.onChange(v); setSelectedGroup(v); form.setValue("winnerId", ""); }}>
                  <FormControl>
                    <SelectTrigger data-testid="select-auction-group">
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

            <FormField control={form.control} name="winnerId" render={({ field }) => (
              <FormItem>
                <FormLabel>Winner</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger data-testid="select-auction-winner">
                      <SelectValue placeholder="Select winner" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {getMembers(watchGroup || undefined).map(m => (
                      <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                    ))}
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
                      <SelectTrigger data-testid="select-auction-month">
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
                    <Input type="number" data-testid="input-auction-year"
                      {...field} onChange={e => field.onChange(+e.target.value)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="auctionDate" render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Input type="date" data-testid="input-auction-date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <FormField control={form.control} name="totalPot" render={({ field }) => (
                <FormItem>
                  <FormLabel>Total Pot (₹)</FormLabel>
                  <FormControl>
                    <Input type="number" data-testid="input-total-pot"
                      {...field} onChange={e => field.onChange(+e.target.value)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="winningBid" render={({ field }) => (
                <FormItem>
                  <FormLabel>Winning Bid (₹)</FormLabel>
                  <FormControl>
                    <Input type="number" data-testid="input-winning-bid"
                      {...field} onChange={e => field.onChange(+e.target.value)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="amountReceived" render={({ field }) => (
                <FormItem>
                  <FormLabel>Received (₹)</FormLabel>
                  <FormControl>
                    <Input type="number" data-testid="input-amount-received"
                      {...field} onChange={e => field.onChange(+e.target.value)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <FormField control={form.control} name="notes" render={({ field }) => (
              <FormItem>
                <FormLabel>Notes (optional)</FormLabel>
                <FormControl>
                  <Input placeholder="Any additional notes" data-testid="input-auction-notes" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" data-testid="btn-save-auction">{editAuction ? "Update" : "Record"} Auction</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function Auctions() {
  const [auctions, setAuctions] = useState(getAuctions);
  const [search, setSearch] = useState("");
  const [filterGroup, setFilterGroup] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editAuction, setEditAuction] = useState<Auction | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { toast } = useToast();
  const groups = getChitGroups();
  const members = getMembers();

  const refresh = useCallback(() => setAuctions(getAuctions()), []);

  const filtered = auctions.filter(a => {
    const winner = members.find(m => m.id === a.winnerId);
    const matchSearch = !search || winner?.name.toLowerCase().includes(search.toLowerCase());
    const matchGroup = filterGroup === "all" || a.chitGroupId === filterGroup;
    return matchSearch && matchGroup;
  }).sort((a, b) => new Date(b.auctionDate).getTime() - new Date(a.auctionDate).getTime());

  const totalDisbursed = auctions.reduce((s, a) => s + a.amountReceived, 0);
  const totalBids = auctions.reduce((s, a) => s + a.winningBid, 0);

  const handleDelete = () => {
    if (!deleteId) return;
    deleteAuction(deleteId);
    toast({ title: "Auction deleted" });
    setDeleteId(null);
    refresh();
  };

  return (
    <div className="p-6 space-y-5 h-full overflow-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Auctions</h1>
          <p className="text-muted-foreground text-sm mt-1">Track all chit auction results</p>
        </div>
        <Button onClick={() => { setEditAuction(null); setShowForm(true); }} data-testid="btn-add-auction">
          <Plus className="w-4 h-4 mr-2" /> Record Auction
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-card-border shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground font-medium">Total Auctions</p>
            <p className="text-2xl font-bold mt-1 text-foreground" data-testid="stat-total-auctions">{auctions.length}</p>
          </CardContent>
        </Card>
        <Card className="border-card-border shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground font-medium">Total Disbursed</p>
            <p className="text-lg font-bold mt-1 text-green-600 dark:text-green-400" data-testid="stat-total-disbursed">{formatCurrency(totalDisbursed)}</p>
          </CardContent>
        </Card>
        <Card className="border-card-border shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground font-medium">Total Bids Won</p>
            <p className="text-lg font-bold mt-1 text-primary" data-testid="stat-total-bids">{formatCurrency(totalBids)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-40">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search by winner name..." value={search}
            onChange={e => setSearch(e.target.value)} data-testid="input-search-auctions" />
        </div>
        <Select value={filterGroup} onValueChange={setFilterGroup}>
          <SelectTrigger className="w-44" data-testid="select-filter-auction-group">
            <SelectValue placeholder="All groups" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Groups</SelectItem>
            {groups.map(g => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card className="border-card-border border-dashed">
          <CardContent className="p-12 text-center">
            <Gavel className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <h3 className="font-medium text-foreground mb-1">No auctions found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {search || filterGroup !== "all" ? "Try adjusting your filters" : "Record your first auction result"}
            </p>
            {!search && filterGroup === "all" && (
              <Button onClick={() => setShowForm(true)} data-testid="btn-record-first-auction">
                <Plus className="w-4 h-4 mr-2" /> Record Auction
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(auction => {
            const winner = members.find(m => m.id === auction.winnerId);
            const group = groups.find(g => g.id === auction.chitGroupId);
            const savings = auction.totalPot - auction.amountReceived;

            return (
              <Card key={auction.id} className="border-card-border shadow-sm" data-testid={`card-auction-${auction.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Trophy className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-sm text-foreground">{winner?.name || "Unknown"}</p>
                          {group && <Badge variant="outline" className="text-xs">{group.name}</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {MONTHS[auction.month - 1]} {auction.year} • {new Date(auction.auctionDate).toLocaleDateString("en-IN")}
                        </p>
                        {auction.notes && (
                          <p className="text-xs text-muted-foreground mt-1 italic">{auction.notes}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start gap-6 flex-shrink-0">
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Pot</p>
                        <p className="text-sm font-medium text-foreground">{formatCurrency(auction.totalPot)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Bid Won</p>
                        <p className="text-sm font-medium text-primary">{formatCurrency(auction.winningBid)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Received</p>
                        <p className="text-sm font-semibold text-green-600 dark:text-green-400">{formatCurrency(auction.amountReceived)}</p>
                      </div>
                      <div className="flex gap-1 items-center">
                        <Button size="icon" variant="ghost"
                          onClick={() => { setEditAuction(auction); setShowForm(true); }}
                          data-testid={`btn-edit-auction-${auction.id}`}>
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button size="icon" variant="ghost" className="text-destructive"
                          onClick={() => setDeleteId(auction.id)}
                          data-testid={`btn-delete-auction-${auction.id}`}>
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

      <AuctionFormDialog
        open={showForm}
        onClose={() => setShowForm(false)}
        editAuction={editAuction}
        onSave={refresh}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Auction?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete this auction record.</AlertDialogDescription>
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
