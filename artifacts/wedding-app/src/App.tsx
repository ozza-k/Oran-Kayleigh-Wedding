import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { AuthLayout } from "@/components/layout/AuthLayout";
import Home from "@/pages/Home";
import Info from "@/pages/Info";
import Photos from "@/pages/Photos";
import Songs from "@/pages/Songs";
import Gift from "@/pages/Gift";
import Notebook from "@/pages/Notebook";
import Admin from "@/pages/Admin";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/">
        <AuthLayout><Home /></AuthLayout>
      </Route>
      <Route path="/info">
        <AuthLayout><Info /></AuthLayout>
      </Route>
      <Route path="/photos">
        <AuthLayout><Photos /></AuthLayout>
      </Route>
      <Route path="/songs">
        <AuthLayout><Songs /></AuthLayout>
      </Route>
      <Route path="/gift">
        <AuthLayout><Gift /></AuthLayout>
      </Route>
      <Route path="/notebook">
        <AuthLayout><Notebook /></AuthLayout>
      </Route>
      <Route path="/admin">
        <AuthLayout><Admin /></AuthLayout>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
