import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

import Home from "@/pages/Home";
import Recipes from "@/pages/Recipes";
import RecipeDetail from "@/pages/RecipeDetail";
import Flavors from "@/pages/Flavors";
import Stores from "@/pages/Stores";
import Tips from "@/pages/Tips";
import Contact from "@/pages/Contact";
import Advertising from "@/pages/Advertising";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";

const queryClient = new QueryClient();

function Router() {
  return (
    <div className="flex flex-col min-h-screen font-sans">
      <Navbar />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/receptek" component={Recipes} />
          <Route path="/receptek/:slug" component={RecipeDetail} />
          <Route path="/izek" component={Flavors} />
          <Route path="/uzletek" component={Stores} />
          <Route path="/tippek" component={Tips} />
          <Route path="/kapcsolat" component={Contact} />
          <Route path="/hirdetes" component={Advertising} />
          <Route path="/adatvedelem" component={Privacy} />
          <Route path="/felhasznalasi-feltetelek" component={Terms} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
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
