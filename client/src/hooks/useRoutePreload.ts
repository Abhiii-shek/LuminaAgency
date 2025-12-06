const routeImports: Record<string, () => Promise<unknown>> = {
  "/": () => import("@/pages/Home"),
  "/services": () => import("@/pages/Services"),
  "/portfolio": () => import("@/pages/Portfolio"),
  "/about": () => import("@/pages/About"),
  "/contact": () => import("@/pages/Contact"),
  "/blog": () => import("@/pages/Blog"),
  "/admin": () => import("@/pages/Admin"),
};

const preloadedRoutes = new Set<string>();

export function preloadRoute(path: string) {
  if (preloadedRoutes.has(path)) return;
  
  const importFn = routeImports[path];
  if (importFn) {
    preloadedRoutes.add(path);
    importFn();
  }
}

export function useRoutePreload() {
  const handlePreload = (path: string) => {
    preloadRoute(path);
  };

  return { preloadRoute: handlePreload };
}

export function preloadAllRoutes() {
  Object.keys(routeImports).forEach(preloadRoute);
}

export function preloadAdjacentRoutes(currentPath: string) {
  const routes = Object.keys(routeImports);
  const currentIndex = routes.indexOf(currentPath);
  
  if (currentIndex > 0) preloadRoute(routes[currentIndex - 1]);
  if (currentIndex < routes.length - 1) preloadRoute(routes[currentIndex + 1]);
}
