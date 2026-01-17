import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { SearchCommand } from "@/components/search-command";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import Dashboard from "@/pages/dashboard";
import TrainStudio from "@/pages/train";
import TrainNew from "@/pages/train-new";
import Models from "@/pages/models";
import ModelDetail from "@/pages/model-detail";
import UseCases from "@/pages/use-cases";
import UseCaseDetail from "@/pages/use-case-detail";
import Features from "@/pages/features";
import FeatureDetail from "@/pages/feature-detail";
import Experiments from "@/pages/experiments";
import ExperimentDetail from "@/pages/experiment-detail";
import TrainingJobDetail from "@/pages/training-job-detail";
import Monitoring from "@/pages/monitoring";
import Settings from "@/pages/settings";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/training/new" component={TrainNew} />
      <Route path="/training/:id" component={TrainingJobDetail} />
      <Route path="/training" component={TrainStudio} />
      <Route path="/models/:id" component={ModelDetail} />
      <Route path="/models" component={Models} />
      <Route path="/use-cases/:id" component={UseCaseDetail} />
      <Route path="/use-cases" component={UseCases} />
      <Route path="/features/:id" component={FeatureDetail} />
      <Route path="/features" component={Features} />
      <Route path="/experiments/:id" component={ExperimentDetail} />
      <Route path="/experiments" component={Experiments} />
      <Route path="/monitoring" component={Monitoring} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <SidebarProvider style={sidebarStyle}>
            <div className="flex h-screen w-full">
              <AppSidebar />
              <div className="flex flex-col flex-1 overflow-hidden">
                <header className="flex h-14 items-center justify-between gap-4 border-b bg-card px-4">
                  <div className="flex items-center gap-3">
                    <SidebarTrigger data-testid="button-sidebar-toggle" />
                    <SearchCommand />
                  </div>
                  <ThemeToggle />
                </header>
                <main className="flex-1 overflow-auto bg-background">
                  <Router />
                </main>
              </div>
            </div>
          </SidebarProvider>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
