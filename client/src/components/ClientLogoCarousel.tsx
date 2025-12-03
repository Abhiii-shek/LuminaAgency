import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface ClientLogo {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl?: string;
}

export function ClientLogoCarousel() {
  const [logos, setLogos] = useState<ClientLogo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLogos();
  }, []);

  const loadLogos = async () => {
    try {
      const response = await fetch("/api/client-logos");
      if (response.ok) {
        setLogos(await response.json());
      }
    } catch (error) {
      console.error("Failed to load client logos:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || logos.length === 0) {
    return null;
  }

  const duplicatedLogos = [...logos, ...logos, ...logos];

  return (
    <section className="py-16 relative overflow-hidden border-y border-white/[0.08]">
      <div className="absolute inset-0 bg-[#030303]" />
      <div className="container px-4 md:px-6 relative z-10">
        <div className="text-center mb-10">
          <h2 className="text-sm uppercase tracking-widest text-white/40 mb-2">Trusted By</h2>
          <p className="text-lg text-white/60">Leading brands we've had the pleasure to work with</p>
        </div>
        
        <div className="relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-[#030303] to-transparent z-10" />
          <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-[#030303] to-transparent z-10" />
          
          <motion.div
            className="flex gap-12 items-center"
            animate={{
              x: [0, -100 * logos.length],
            }}
            transition={{
              x: {
                repeat: Infinity,
                repeatType: "loop",
                duration: logos.length * 3,
                ease: "linear",
              },
            }}
          >
            {duplicatedLogos.map((logo, index) => (
              <motion.div
                key={`${logo.id}-${index}`}
                className="flex-shrink-0"
                whileHover={{ scale: 1.1 }}
              >
                {logo.websiteUrl ? (
                  <a 
                    href={logo.websiteUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block"
                    data-testid={`client-logo-link-${logo.id}`}
                  >
                    <div className="w-32 h-16 flex items-center justify-center grayscale hover:grayscale-0 opacity-60 hover:opacity-100 transition-all duration-300">
                      <img 
                        src={logo.logoUrl} 
                        alt={logo.name}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                  </a>
                ) : (
                  <div 
                    className="w-32 h-16 flex items-center justify-center grayscale hover:grayscale-0 opacity-60 hover:opacity-100 transition-all duration-300"
                    data-testid={`client-logo-${logo.id}`}
                  >
                    <img 
                      src={logo.logoUrl} 
                      alt={logo.name}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
