import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider, useApp } from "@/contexts/AppContext";
import AppContainer from "@/components/layout/AppContainer";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import AITherapist from "@/pages/ai-therapist";
import Community from "@/pages/community";
import Journal from "@/pages/journal";
import Resources from "@/pages/resources";
import Profile from "@/pages/profile";
import Breathe from "@/pages/breathe";
import Feedback from "@/pages/feedback";
import Moderation from "@/pages/moderation";
import Auth from "@/pages/auth";

function AuthenticatedRouter() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/ai-therapist" component={AITherapist} />
      <Route path="/community" component={Community} />
      <Route path="/journal" component={Journal} />
      {/* Resources tab removed for MVP */}
      <Route path="/profile" component={Profile} />
      <Route path="/breathe" component={Breathe} />
      <Route path="/feedback" component={Feedback} />
      <Route path="/moderation" component={Moderation} />
      <Route component={NotFound} />
    </Switch>
  );
}

function Router() {
  const { isAuthenticated } = useApp();

  if (!isAuthenticated) {
    return <Auth />;
  }

  return (
    <AppContainer>
      <AuthenticatedRouter />
    </AppContainer>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AppProvider>
    </QueryClientProvider>
  );
}

export default App;
