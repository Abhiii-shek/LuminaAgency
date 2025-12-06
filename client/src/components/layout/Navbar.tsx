import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Menu } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { preloadRoute } from "@/hooks/useRoutePreload";

export function Navbar() {
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { href: "/", label: "HOME" },
    { href: "/services", label: "OUR SERVICE" },
    { href: "/portfolio", label: "PORTFOLIO" },
    { href: "/about", label: "ABOUT US" },
  ];

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 border-b border-transparent",
        scrolled
          ? "bg-[#030303]/90 backdrop-blur-xl shadow-lg shadow-black/20 border-white/[0.08] py-3"
          : "bg-transparent py-5"
      )}
    >
      <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
        <Link href="/">
          <motion.span 
            whileHover={{ scale: 1.02 }}
            className="font-serif text-2xl font-medium tracking-tight text-white cursor-pointer inline-block"
          >
            Lumina.
          </motion.span>
        </Link>

        <div className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
          {navLinks.map((link, i) => (
            <motion.div
              key={link.href}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 + 0.2, duration: 0.3 }}
              onMouseEnter={() => preloadRoute(link.href)}
              onFocus={() => preloadRoute(link.href)}
            >
              <Link href={link.href}>
                <motion.span
                  className={cn(
                    "relative px-4 py-2 text-sm font-medium transition-colors rounded-full cursor-pointer inline-block",
                    location === link.href
                      ? "text-white"
                      : "text-white/60 hover:text-white"
                  )}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {link.label}
                  {location === link.href && (
                    <motion.span
                      layoutId="navbar-indicator"
                      className="absolute inset-0 bg-white/10 rounded-full -z-10"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                    />
                  )}
                </motion.span>
              </Link>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.3 }}
          className="hidden md:block"
          onMouseEnter={() => preloadRoute("/contact")}
        >
          <Link href="/contact">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button variant="outline" className="rounded-full px-6 font-medium border-white/40 hover:border-white bg-transparent hover:bg-white/10 text-white transition-all duration-300">
                Contact Us
              </Button>
            </motion.div>
          </Link>
        </motion.div>

        <div className="md:hidden">
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <motion.div whileTap={{ scale: 0.9 }}>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 hover:text-white">
                  <Menu className="h-6 w-6" />
                </Button>
              </motion.div>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px] bg-[#030303]/95 backdrop-blur-xl border-white/[0.08]">
              <div className="flex flex-col gap-2 mt-10">
                <AnimatePresence>
                  {navLinks.map((link, i) => (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05, duration: 0.3 }}
                    >
                      <Link href={link.href}>
                        <motion.span
                          whileHover={{ x: 10 }}
                          className={cn(
                            "block text-lg font-medium transition-colors py-3 px-4 rounded-xl cursor-pointer",
                            location === link.href
                              ? "text-white bg-white/10"
                              : "text-white/60 hover:text-white hover:bg-white/5"
                          )}
                          onClick={() => setIsOpen(false)}
                        >
                          {link.label}
                        </motion.span>
                      </Link>
                    </motion.div>
                  ))}
                </AnimatePresence>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25, duration: 0.3 }}
                  className="mt-4"
                >
                  <Link href="/contact">
                    <Button 
                      variant="outline"
                      className="w-full rounded-full border-white/40 hover:border-white bg-transparent hover:bg-white/10 text-white h-12" 
                      onClick={() => setIsOpen(false)}
                    >
                      Contact Us
                    </Button>
                  </Link>
                </motion.div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.nav>
  );
}
