import { useLocation, Link } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Users,
  Wallet,
  Gavel,
  CreditCard,
  TrendingUp,
  IndianRupee,
  LogOut,
  User,
  Settings,
  Database,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logout, getCurrentUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { changePassword } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const navItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Chit Groups", url: "/chit-groups", icon: Wallet },
  { title: "Members", url: "/members", icon: Users },
  { title: "Contributions", url: "/contributions", icon: CreditCard },
  { title: "Auctions", url: "/auctions", icon: Gavel },
  { title: "Reports", url: "/reports", icon: TrendingUp },
  { title: "Data", url: "/data", icon: Database },
];

const changePwSchema = z.object({
  currentPassword: z.string().min(1, "Required"),
  newPassword: z.string().min(4, "Min. 4 characters"),
  confirmPassword: z.string().min(1, "Required"),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: "Passwords do not match", path: ["confirmPassword"],
});

type ChangePwForm = z.infer<typeof changePwSchema>;

function ChangePasswordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const form = useForm<ChangePwForm>({
    resolver: zodResolver(changePwSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = async (data: ChangePwForm) => {
    const success = await changePassword(data.currentPassword, data.newPassword);
    if (success) {
      toast({ title: "Password changed successfully" });
      form.reset();
      onClose();
    } else {
      toast({ title: "Incorrect current password", variant: "destructive" });
      form.setValue("currentPassword", "");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Change Password</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="currentPassword" render={({ field }) => (
              <FormItem>
                <FormLabel>Current Password</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input type={showCurrent ? "text" : "password"} className="pr-10"
                      data-testid="input-current-password" {...field} />
                    <button type="button" onClick={() => setShowCurrent(!showCurrent)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="newPassword" render={({ field }) => (
              <FormItem>
                <FormLabel>New Password</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input type={showNew ? "text" : "password"} className="pr-10"
                      data-testid="input-new-password" {...field} />
                    <button type="button" onClick={() => setShowNew(!showNew)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="confirmPassword" render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm New Password</FormLabel>
                <FormControl>
                  <Input type="password" data-testid="input-confirm-new-password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" data-testid="btn-change-password">Update Password</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export function AppSidebar({ onLogout }: { onLogout: () => void }) {
  const [location] = useLocation();
  const [showChangePw, setShowChangePw] = useState(false);
  const username = getCurrentUser() || "User";
  const initials = username.slice(0, 2).toUpperCase();

  const handleLogout = () => {
    logout();
    onLogout();
  };

  return (
    <>
      <Sidebar>
        <SidebarHeader className="p-4 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-md bg-sidebar-primary flex-shrink-0">
              <IndianRupee className="w-5 h-5 text-sidebar-primary-foreground" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm text-sidebar-foreground leading-none">ChitFund</p>
              <p className="text-xs text-sidebar-foreground/60 mt-0.5">Manager</p>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel className="text-sidebar-foreground/50 text-xs uppercase tracking-wider px-3 py-2">
              Navigation
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map((item) => {
                  const isActive = item.url === "/"
                    ? location === "/"
                    : location.startsWith(item.url);
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        data-active={isActive}
                        className={cn(
                          "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                          isActive
                            ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                            : "text-sidebar-foreground/70 hover-elevate"
                        )}
                      >
                        <Link href={item.url} data-testid={`nav-${item.title.toLowerCase().replace(" ", "-")}`}>
                          <item.icon className="w-4 h-4 flex-shrink-0" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="p-3 border-t border-sidebar-border space-y-2">
          {/* User Info */}
          <div className="flex items-center gap-2.5 px-1 py-1.5">
            <Avatar className="w-7 h-7 flex-shrink-0">
              <AvatarFallback className="text-xs bg-sidebar-primary/20 text-sidebar-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-sidebar-foreground truncate">{username}</p>
              <p className="text-[10px] text-sidebar-foreground/50">Administrator</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-1">
            <button
              onClick={() => setShowChangePw(true)}
              className="flex-1 flex items-center justify-center gap-1.5 text-xs text-sidebar-foreground/60 hover:text-sidebar-foreground py-1.5 px-2 rounded-md hover-elevate transition-colors"
              data-testid="btn-change-password-open"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Password</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex-1 flex items-center justify-center gap-1.5 text-xs text-sidebar-foreground/60 hover:text-red-400 py-1.5 px-2 rounded-md hover-elevate transition-colors"
              data-testid="btn-logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>

          <div className="text-[10px] text-sidebar-foreground/30 text-center">
            Works offline • Data saved locally
          </div>
        </SidebarFooter>
      </Sidebar>

      <ChangePasswordDialog open={showChangePw} onClose={() => setShowChangePw(false)} />
    </>
  );
}
