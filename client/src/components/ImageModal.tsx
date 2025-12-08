import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";

interface ImageModalProps {
  isOpen: boolean;
  image: string;
  title: string;
  onClose: () => void;
}

export function ImageModal({ isOpen, image, title, onClose }: ImageModalProps) {
  const scrollPositionRef = useRef(0);
  const wasOpenRef = useRef(false);

  const lockScroll = useCallback(() => {
    scrollPositionRef.current = window.scrollY;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.width = "100%";
    document.body.style.top = `-${scrollPositionRef.current}px`;
  }, []);

  const unlockScroll = useCallback(() => {
    const savedPosition = scrollPositionRef.current;
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    document.body.style.position = "";
    document.body.style.width = "";
    document.body.style.top = "";
    requestAnimationFrame(() => {
      window.scrollTo(0, savedPosition);
    });
  }, []);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen && !wasOpenRef.current) {
      lockScroll();
      document.addEventListener("keydown", handleEscape);
      wasOpenRef.current = true;
    }

    if (!isOpen && wasOpenRef.current) {
      unlockScroll();
      document.removeEventListener("keydown", handleEscape);
      wasOpenRef.current = false;
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose, lockScroll, unlockScroll]);

  useEffect(() => {
    return () => {
      if (wasOpenRef.current) {
        unlockScroll();
      }
    };
  }, [unlockScroll]);

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0" style={{ zIndex: 99999 }}>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute inset-0 flex flex-col items-center justify-center p-4 md:p-8"
          >
            {/* Close Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className="absolute top-4 right-4 md:top-8 md:right-8 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full p-3 transition-all z-10"
            >
              <X size={24} />
            </motion.button>

            {/* Image Container */}
            <div className="relative max-w-6xl w-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
              <motion.img
                initial={{ y: 20 }}
                animate={{ y: 0 }}
                src={image}
                alt={title}
                className="w-full h-auto rounded-2xl shadow-2xl object-contain max-h-[80vh]"
              />
              
              {/* Title */}
              {title && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="mt-6 text-center text-white text-xl md:text-2xl font-serif font-medium"
                >
                  {title}
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
