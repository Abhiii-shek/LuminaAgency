"use client";

import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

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

function ScrollIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, duration: 0.8 }}
      className="absolute bottom-8 right-8 md:bottom-12 md:right-12"
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="relative w-24 h-24 md:w-28 md:h-28"
      >
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <defs>
            <path
              id="circlePath"
              d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
            />
          </defs>
          <text className="fill-white/60 text-[10px] uppercase tracking-[0.3em]">
            <textPath href="#circlePath" startOffset="0%">
              digital agency in the • creative space •
            </textPath>
          </text>
        </svg>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.5, duration: 0.5 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <motion.div
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown className="w-5 h-5 text-white/80" />
          </motion.div>
        </motion.div>
      </motion.div>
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
    <div className="relative min-h-screen w-full flex items-center justify-start overflow-hidden bg-[#030303]">
      <div className="absolute inset-0 overflow-hidden">
        <GeometricCircle
          delay={0.2}
          size={800}
          strokeWidth={1}
          className="left-[-20%] top-[10%]"
        />
        <GeometricCircle
          delay={0.4}
          size={600}
          strokeWidth={1}
          className="left-[-15%] top-[20%]"
        />
        <GeometricCircle
          delay={0.6}
          size={400}
          strokeWidth={1}
          className="right-[-10%] bottom-[-10%]"
        />
        
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.03] via-transparent to-violet-500/[0.03]" />
      </div>

      <div className="relative z-10 container mx-auto px-6 md:px-12 lg:px-20 pt-32">
        <div className="max-w-5xl">
          <motion.h1
            custom={0}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-normal italic leading-[1.1] tracking-tight text-white mb-8"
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
            className="text-base md:text-lg text-white/50 max-w-xl leading-relaxed"
          >
            {subtitle}
          </motion.p>
        </div>
      </div>

      <ScrollIndicator />

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#030303] to-transparent pointer-events-none" />
    </div>
  );
}

export { HeroGeometric }
