import { motion } from "framer-motion";

export function SkipToContent() {
  const handleSkip = () => {
    const main = document.querySelector("main");
    if (main) {
      main.setAttribute("tabindex", "-1");
      main.focus();
      main.removeAttribute("tabindex");
    }
  };

  return (
    <motion.a
      href="#main-content"
      onClick={(e) => {
        e.preventDefault();
        handleSkip();
      }}
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:bg-white focus:text-black focus:rounded-lg focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
      whileFocus={{ scale: 1.05 }}
    >
      Skip to main content
    </motion.a>
  );
}
