"use client";

import { motion } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

function GeometricCircle({
  className,
  delay = 0,
  size = 400,
  strokeWidth = 1,
}: {
  className?: string;
  delay?: number;
  size?: number;
  strokeWidth?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 1.5,
        delay,
        ease: [0.23, 0.86, 0.39, 0.96],
      }}
      className={cn("absolute", className)}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        fill="none"
        className="opacity-20"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={(size / 2) - strokeWidth}
          stroke="url(#circleGradient)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <defs>
          <linearGradient id="circleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.3)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.1)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
      </svg>
    </motion.div>
  );
}


function HeroGeometric({
  badge,
  title1 = "Relate to our creative designs that",
  title2 = "are beyond your expectations",
  subtitle = "Leading digital agency with solid design and development expertise.",
}: {
  badge?: string;
  title1?: string;
  title2?: string;
  subtitle?: string;
}) {
  const fadeUpVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 1,
        delay: 0.3 + i * 0.15,
        ease: [0.25, 0.4, 0.25, 1] as const,
      },
    }),
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-start overflow-hidden">
      <div className="absolute inset-0">
        <img 
          src="/attached_assets/ChatGPT_Image_Dec_7,_2025,_12_15_25_AM_1765046746151.png" 
          alt="Hero background"
          className="w-full h-full object-cover object-center"
        />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 md:px-12 lg:px-20 mt-4 sm:mt-2 md:mt-0">
        <div className="max-w-5xl">
          <motion.h1
            custom={0}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-normal italic leading-[1.1] tracking-tight text-white mb-4 sm:mb-6 md:mb-8"
          >
            {title1}
            <br />
            {title2}
          </motion.h1>

          <motion.p
            custom={1}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="text-base sm:text-lg md:text-xl text-white/60 max-w-md sm:max-w-lg md:max-w-xl leading-relaxed mb-8 sm:mb-10"
          >
            {subtitle}
          </motion.p>

          <motion.div
            custom={2}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5"
          >
            <Link href="/portfolio">
              <button
                className="group inline-flex items-center justify-center gap-2 bg-[#110a29] hover:bg-[#1a1040] text-white font-semibold py-4 px-8 rounded-full transition-all duration-300 text-base sm:text-lg shadow-lg hover:shadow-xl"
                data-testid="button-hero-view-portfolio"
              >
                View Our Work
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </button>
            </Link>
            <Link href="/contact">
              <button
                className="group inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold py-4 px-8 rounded-full transition-all duration-300 text-base sm:text-lg backdrop-blur-sm border border-white/20"
                data-testid="button-hero-contact-us"
              >
                Get In Touch
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </button>
            </Link>
          </motion.div>
          
          <motion.div
            custom={3}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="sm:hidden mt-6 flex justify-center"
          >
            <div className="relative w-20 h-20 animate-spin-slow">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                  <path
                    id="ctaCirclePathMobile"
                    d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
                  />
                </defs>
                <text className="fill-white/60 text-[10px] uppercase tracking-[0.3em]">
                  <textPath href="#ctaCirclePathMobile" startOffset="0%">
                    CREATIVE DIGITAL AGENCY • CREATIVE DIGITAL AGENCY • CREATIVE DIGITAL AGENCY •
                  </textPath>
                </text>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <ArrowDown className="w-5 h-5 text-white/80 animate-bounce" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="absolute top-1/2 -translate-y-1/2 right-4 sm:right-8 md:right-12 lg:right-20 hidden sm:block z-10 mt-16 sm:mt-20 md:mt-24"
      >
        <div className="relative w-24 h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 animate-spin-slow">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <defs>
              <path
                id="ctaCirclePath"
                d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
              />
            </defs>
            <text className="fill-white/60 text-[10px] uppercase tracking-[0.3em]">
              <textPath href="#ctaCirclePath" startOffset="0%">
                CREATIVE DIGITAL AGENCY • CREATIVE DIGITAL AGENCY • CREATIVE DIGITAL AGENCY •
              </textPath>
            </text>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <ArrowDown className="w-5 h-5 text-white/80 animate-bounce" />
          </div>
        </div>
      </motion.div>

      <div className="absolute bottom-0 left-0 right-0 h-24 sm:h-32 bg-gradient-to-t from-[#030303] to-transparent pointer-events-none" />
    </div>
  );
}

export { HeroGeometric }
