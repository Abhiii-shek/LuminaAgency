import { motion } from "framer-motion";

export function HeroSkeleton() {
  return (
    <div className="py-20 relative">
      <div className="container px-4 md:px-6 text-center">
        <motion.div
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="space-y-4"
        >
          <div className="h-12 w-64 bg-white/10 rounded-xl mx-auto" />
          <div className="h-6 w-96 bg-white/5 rounded-lg mx-auto max-w-full" />
        </motion.div>
      </div>
    </div>
  );
}

export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
          className="bg-white/[0.03] rounded-2xl overflow-hidden border border-white/[0.08]"
        >
          <div className="h-48 bg-white/5" />
          <div className="p-6 space-y-4">
            <div className="h-6 w-3/4 bg-white/10 rounded-lg" />
            <div className="space-y-2">
              <div className="h-4 w-full bg-white/5 rounded" />
              <div className="h-4 w-5/6 bg-white/5 rounded" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export function ServiceSkeleton() {
  return (
    <motion.div
      animate={{ opacity: [0.3, 0.6, 0.3] }}
      transition={{ duration: 1.5, repeat: Infinity }}
      className="flex flex-col md:flex-row gap-12 items-center"
    >
      <div className="w-full md:w-1/2">
        <div className="aspect-[4/3] bg-white/5 rounded-3xl" />
      </div>
      <div className="w-full md:w-1/2 space-y-4">
        <div className="h-10 w-2/3 bg-white/10 rounded-xl" />
        <div className="space-y-2">
          <div className="h-4 w-full bg-white/5 rounded" />
          <div className="h-4 w-5/6 bg-white/5 rounded" />
          <div className="h-4 w-4/5 bg-white/5 rounded" />
        </div>
        <div className="grid grid-cols-2 gap-3 pt-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-8 bg-white/5 rounded-lg" />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export function TestimonialSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
          className="bg-white/[0.03] p-8 rounded-3xl border border-white/[0.08]"
        >
          <div className="flex gap-1 mb-4">
            {Array.from({ length: 5 }).map((_, j) => (
              <div key={j} className="w-4 h-4 bg-white/10 rounded" />
            ))}
          </div>
          <div className="space-y-2 mb-6">
            <div className="h-4 w-full bg-white/5 rounded" />
            <div className="h-4 w-5/6 bg-white/5 rounded" />
            <div className="h-4 w-4/5 bg-white/5 rounded" />
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-full" />
            <div className="space-y-1">
              <div className="h-4 w-24 bg-white/10 rounded" />
              <div className="h-3 w-20 bg-white/5 rounded" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export function PortfolioGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.05 }}
          className="aspect-[4/3] bg-white/5 rounded-2xl"
        />
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-[#030303]">
      <div className="py-20">
        <div className="container px-4 md:px-6">
          <motion.div
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="space-y-8"
          >
            <div className="text-center space-y-4">
              <div className="h-12 w-64 bg-white/10 rounded-xl mx-auto" />
              <div className="h-6 w-96 bg-white/5 rounded-lg mx-auto max-w-full" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white/[0.03] rounded-2xl overflow-hidden border border-white/[0.08]"
                >
                  <div className="h-48 bg-white/5" />
                  <div className="p-6 space-y-4">
                    <div className="h-6 w-3/4 bg-white/10 rounded-lg" />
                    <div className="space-y-2">
                      <div className="h-4 w-full bg-white/5 rounded" />
                      <div className="h-4 w-5/6 bg-white/5 rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
