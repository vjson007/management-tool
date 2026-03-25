import { useEffect, useState } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import ChitGroups from "@/pages/chit-groups";
import Members from "@/pages/members";
import Contributions from "@/pages/contributions";
import Auctions from "@/pages/auctions";
import Reports from "@/pages/reports";
import DataManagement from "@/pages/data-management";
import Login from "@/pages/login";
import Setup from "@/pages/setup";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { seedData } from "@/lib/store";
import { isLoggedIn, isSetupComplete } from "@/lib/auth";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/chit-groups" component={ChitGroups} />
      <Route path="/members" component={Members} />
      <Route path="/contributions" component={Contributions} />
      <Route path="/auctions" component={Auctions} />
      <Route path="/reports" component={Reports} />
      <Route path="/data" component={DataManagement} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [authState, setAuthState] = useState<"loading" | "setup" | "login" | "app">("loading");

  useEffect(() => {
    seedData();

    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
      });
    }

    if (!isSetupComplete()) {
      setAuthState("setup");
    } else if (!isLoggedIn()) {
      setAuthState("login");
    } else {
      setAuthState("app");
    }
  }, []);

  const style = {
    "--sidebar-width": "14rem",
    "--sidebar-width-icon": "3.5rem",
  };

  if (authState === "loading") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (authState === "setup") {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Setup onSetup={() => setAuthState("login")} />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    );
  }

  if (authState === "login") {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Login onLogin={() => setAuthState("app")} />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={style as React.CSSProperties}>
          <div className="flex h-screen w-full overflow-hidden">
            <AppSidebar onLogout={() => setAuthState("login")} />
            <div className="flex flex-col flex-1 min-w-0">
              <header className="flex items-center gap-2 px-4 py-2 border-b border-border bg-background flex-shrink-0">
                <SidebarTrigger data-testid="button-sidebar-toggle" />
                <div className="flex-1" />
                <div className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md">
                  Offline Ready
                </div>
              </header>
              <main className="flex-1 overflow-hidden">
                <Router />
              </main>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
