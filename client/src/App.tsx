import { Switch, Route, useLocation } from "wouter";
import { lazy, Suspense, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { PageTransition } from "@/components/PageTransition";
import { LoadingBar } from "@/components/LoadingBar";
import { SkipToContent } from "@/components/Accessibility";
import { JsonLdOrganization } from "@/components/SEO";
import { PageSkeleton } from "@/components/PageSkeleton";
import { preloadAllRoutes } from "@/hooks/useRoutePreload";
import { ScrollRestoration } from "@/components/ScrollRestoration";

const Home = lazy(() => import("@/pages/Home"));
const Services = lazy(() => import("@/pages/Services"));
const Portfolio = lazy(() => import("@/pages/Portfolio"));
const About = lazy(() => import("@/pages/About"));
const Contact = lazy(() => import("@/pages/Contact"));
const Blog = lazy(() => import("@/pages/Blog"));
const Admin = lazy(() => import("@/pages/Admin"));
const NotFound = lazy(() => import("@/pages/not-found"));

function AnimatedRoutes() {
  const [location] = useLocation();
  
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AnimatePresence mode="wait" initial={false}>
        <PageTransition key={location}>
          <Switch location={location}>
            <Route path="/" component={Home} />
            <Route path="/services" component={Services} />
            <Route path="/portfolio" component={Portfolio} />
            <Route path="/about" component={About} />
            <Route path="/blog" component={Blog} />
            <Route path="/contact" component={Contact} />
            <Route path="/admin" component={Admin} />
            <Route component={NotFound} />
          </Switch>
        </PageTransition>
      </AnimatePresence>
    </Suspense>
  );
}

function App() {
  useEffect(() => {
    const timer = setTimeout(() => {
      preloadAllRoutes();
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="never">
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <ScrollRestoration />
            <SkipToContent />
            <LoadingBar />
            <JsonLdOrganization />
            <Toaster />
            <AnimatedRoutes />
          </TooltipProvider>
        </QueryClientProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
