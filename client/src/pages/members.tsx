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
  getChitGroups, getMembers, saveMember, updateMember, deleteMember, getContributions
} from "@/lib/store";
import type { Member, InsertMember } from "@shared/schema";
import { memberSchema } from "@shared/schema";
import { Plus, Pencil, Trash2, Users, Phone, Mail, MapPin, Search } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";

function getInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

function avatarColor(name: string) {
  const colors = [
    "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
    "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
    "bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300",
    "bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300",
    "bg-pink-100 text-pink-700 dark:bg-pink-900/50 dark:text-pink-300",
    "bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300",
  ];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
}

function MemberFormDialog({
  open,
  onClose,
  editMember,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  editMember?: Member | null;
  onSave: () => void;
}) {
  const { toast } = useToast();
  const groups = getChitGroups();

  const form = useForm<InsertMember>({
    resolver: zodResolver(memberSchema),
    defaultValues: editMember
      ? {
          chitGroupId: editMember.chitGroupId,
          name: editMember.name,
          phone: editMember.phone,
          email: editMember.email || "",
          address: editMember.address || "",
          status: editMember.status,
          joinDate: editMember.joinDate,
        }
      : {
          chitGroupId: "",
          name: "",
          phone: "",
          email: "",
          address: "",
          status: "active",
          joinDate: new Date().toISOString().split("T")[0],
        },
  });

  const onSubmit = (data: InsertMember) => {
    if (editMember) {
      updateMember(editMember.id, data);
      toast({ title: "Member updated successfully" });
    } else {
      saveMember(data);
      toast({ title: "Member added successfully" });
    }
    onSave();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{editMember ? "Edit Member" : "Add Member"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="chitGroupId" render={({ field }) => (
              <FormItem>
                <FormLabel>Chit Group</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger data-testid="select-chit-group">
                      <SelectValue placeholder="Select group" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {groups.map(g => (
                      <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="name" render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Ravi Kumar" data-testid="input-member-name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <div className="grid grid-cols-2 gap-3">
              <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input placeholder="9876543210" data-testid="input-phone" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="joinDate" render={({ field }) => (
                <FormItem>
                  <FormLabel>Join Date</FormLabel>
                  <FormControl>
                    <Input type="date" data-testid="input-join-date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <FormField control={form.control} name="email" render={({ field }) => (
              <FormItem>
                <FormLabel>Email (optional)</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="ravi@example.com" data-testid="input-email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="address" render={({ field }) => (
              <FormItem>
                <FormLabel>Address (optional)</FormLabel>
                <FormControl>
                  <Input placeholder="City, State" data-testid="input-address" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="status" render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger data-testid="select-member-status">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" data-testid="btn-save-member">{editMember ? "Update" : "Add"} Member</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function Members() {
  const [members, setMembers] = useState(getMembers);
  const [search, setSearch] = useState("");
  const [filterGroup, setFilterGroup] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editMember, setEditMember] = useState<Member | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { toast } = useToast();
  const groups = getChitGroups();

  const refresh = useCallback(() => setMembers(getMembers()), []);

  const filtered = members.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.phone.includes(search);
    const matchGroup = filterGroup === "all" || m.chitGroupId === filterGroup;
    return matchSearch && matchGroup;
  });

  const handleDelete = () => {
    if (!deleteId) return;
    deleteMember(deleteId);
    toast({ title: "Member removed" });
    setDeleteId(null);
    refresh();
  };

  return (
    <div className="p-6 space-y-5 h-full overflow-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Members</h1>
          <p className="text-muted-foreground text-sm mt-1">{members.length} total members across all groups</p>
        </div>
        <Button onClick={() => { setEditMember(null); setShowForm(true); }} data-testid="btn-add-member">
          <Plus className="w-4 h-4 mr-2" /> Add Member
        </Button>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by name or phone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            data-testid="input-search-members"
          />
        </div>
        <Select value={filterGroup} onValueChange={setFilterGroup}>
          <SelectTrigger className="w-48" data-testid="select-filter-group">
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
            <Users className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <h3 className="font-medium text-foreground mb-1">No members found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {search || filterGroup !== "all" ? "Try adjusting your filters" : "Add your first member to get started"}
            </p>
            {!search && filterGroup === "all" && (
              <Button onClick={() => setShowForm(true)} data-testid="btn-add-first-member">
                <Plus className="w-4 h-4 mr-2" /> Add Member
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(member => {
            const group = groups.find(g => g.id === member.chitGroupId);
            const memberContribs = getContributions(member.chitGroupId).filter(c => c.memberId === member.id);
            const paidCount = memberContribs.filter(c => c.status === "paid").length;
            const totalContrib = memberContribs.filter(c => c.status === "paid").reduce((s, c) => s + c.amount, 0);

            return (
              <Card key={member.id} className="border-card-border shadow-sm" data-testid={`card-member-${member.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="flex-shrink-0">
                      <AvatarFallback className={avatarColor(member.name)}>
                        {getInitials(member.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-foreground truncate">{member.name}</p>
                          {group && (
                            <Badge variant="outline" className="text-xs mt-0.5 max-w-full truncate">
                              {group.name}
                            </Badge>
                          )}
                        </div>
                        <Badge
                          variant="outline"
                          className={`text-xs flex-shrink-0 ${member.status === "active"
                            ? "text-green-600 border-green-200 bg-green-50 dark:bg-green-950/30 dark:border-green-800"
                            : "text-muted-foreground"}`}
                        >
                          {member.status}
                        </Badge>
                      </div>

                      <div className="mt-2 space-y-1">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Phone className="w-3 h-3 flex-shrink-0" />
                          <span>{member.phone}</span>
                        </div>
                        {member.email && (
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Mail className="w-3 h-3 flex-shrink-0" />
                            <span className="truncate">{member.email}</span>
                          </div>
                        )}
                        {member.address && (
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <MapPin className="w-3 h-3 flex-shrink-0" />
                            <span className="truncate">{member.address}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-border">
                        <div className="text-xs text-muted-foreground">
                          <span className="font-medium text-foreground">{paidCount}</span> payments •{" "}
                          <span className="font-medium text-foreground">
                            ₹{totalContrib.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div className="flex gap-1">
                          <Button size="icon" variant="ghost"
                            onClick={() => { setEditMember(member); setShowForm(true); }}
                            data-testid={`btn-edit-member-${member.id}`}>
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button size="icon" variant="ghost" className="text-destructive"
                            onClick={() => setDeleteId(member.id)}
                            data-testid={`btn-delete-member-${member.id}`}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <MemberFormDialog
        open={showForm}
        onClose={() => setShowForm(false)}
        editMember={editMember}
        onSave={refresh}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Member?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the member and all their contribution records. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
