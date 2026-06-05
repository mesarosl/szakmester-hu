import { Switch, Route, Router as WouterRouter } from "wouter";
import History from "@/pages/History";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Recipes from "@/pages/Recipes";
import RecipeDetail from "@/pages/RecipeDetail";
import Stores from "@/pages/Stores";
import Contact from "@/pages/Contact";
import Advertising from "@/pages/Advertising";
import Flavors from "@/pages/Flavors";
import Tips from "@/pages/Tips";
import Admin from "@/pages/Admin";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/admin">
        <Admin />
      </Route>
      <Route>
        <div className="flex min-h-screen flex-col font-sans selection:bg-primary/20 selection:text-primary">
          <Navbar />
          <main className="flex-1">
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/receptek" component={Recipes} />
              <Route path="/receptek/:slug" component={RecipeDetail} />
              <Route path="/izek" component={Flavors} />
              <Route path="/tippek" component={Tips} />
              <Route path="/uzletek" component={Stores} />
              <Route path="/kontakt" component={Contact} />
              <Route path="/hirdetes" component={Advertising} />
              <Route path="/tortenet" component={History} />
              <Route path="/adatvedelem" component={Privacy} />
              <Route path="/felhasznalasi-feltetelek" component={Terms} />
              <Route component={NotFound} />
            </Switch>
          </main>
          <Footer />
        </div>
      </Route>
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
