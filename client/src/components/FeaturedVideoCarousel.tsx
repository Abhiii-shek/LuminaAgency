import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FeaturedVideo {
  id: string;
  brandName: string;
  description: string;
  videoUrl: string;
  thumbnailUrl?: string | null;
  sortOrder?: number;
}

interface FeaturedVideoCarouselProps {
  videos: FeaturedVideo[];
  loading?: boolean;
}

function VideoCard({ video, index }: { video: FeaturedVideo; index: number }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  const handleMouseEnter = useCallback(() => {
    if (isTouchDevice) return;
    setIsPlaying(true);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  }, [isTouchDevice]);

  const handleMouseLeave = useCallback(() => {
    if (isTouchDevice) return;
    setIsPlaying(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [isTouchDevice]);

  const handleTap = useCallback(() => {
    if (!isTouchDevice) return;
    
    if (isPlaying) {
      setIsPlaying(false);
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    } else {
      setIsPlaying(true);
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {});
      }
    }
  }, [isTouchDevice, isPlaying]);

  const thumbnailUrl = video.thumbnailUrl || video.videoUrl.replace(/\.[^/.]+$/, ".jpg");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      className="flex-shrink-0 w-[280px] sm:w-[320px] md:w-[380px] lg:w-[420px]"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleTap}
      data-testid={`video-card-${video.id}`}
    >
      <div className="group relative overflow-hidden rounded-2xl md:rounded-3xl bg-gray-900 aspect-video cursor-pointer">
        <motion.div
          animate={{ scale: isPlaying ? 1.05 : 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="absolute inset-0"
        >
          {!isPlaying && (
            <img
              src={thumbnailUrl}
              alt={video.brandName}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          )}
          
          <video
            ref={videoRef}
            src={video.videoUrl}
            muted
            loop
            playsInline
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
              isPlaying ? "opacity-100" : "opacity-0"
            }`}
          />
        </motion.div>

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        <AnimatePresence>
          {!isPlaying && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-white/30 transition-all duration-300">
                <Play className="w-6 h-6 md:w-7 md:h-7 text-white fill-white ml-1" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          animate={{
            boxShadow: isPlaying
              ? "0 25px 50px -12px rgba(0, 0, 0, 0.5)"
              : "0 10px 25px -5px rgba(0, 0, 0, 0.3)",
          }}
          className="absolute inset-0 rounded-2xl md:rounded-3xl pointer-events-none"
        />

        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6">
          <motion.h3
            animate={{ y: isPlaying ? -4 : 0 }}
            className="text-white text-lg md:text-xl font-semibold mb-1"
          >
            {video.brandName}
          </motion.h3>
          <motion.p
            initial={{ opacity: 0.7 }}
            animate={{ opacity: isPlaying ? 1 : 0.7 }}
            className="text-white/80 text-sm md:text-base line-clamp-1"
          >
            {video.description}
          </motion.p>
        </div>
      </div>
    </motion.div>
  );
}

function VideoCardSkeleton() {
  return (
    <div className="flex-shrink-0 w-[280px] sm:w-[320px] md:w-[380px] lg:w-[420px]">
      <div className="relative overflow-hidden rounded-2xl md:rounded-3xl bg-gray-100 aspect-video animate-pulse">
        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6">
          <div className="h-6 bg-gray-200 rounded w-2/3 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </div>
      </div>
    </div>
  );
}

export function FeaturedVideoCarousel({ videos, loading }: FeaturedVideoCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = useCallback(() => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  }, []);

  useEffect(() => {
    checkScroll();
    const container = scrollRef.current;
    if (container) {
      container.addEventListener("scroll", checkScroll);
      return () => container.removeEventListener("scroll", checkScroll);
    }
  }, [checkScroll, videos]);

  const scroll = useCallback((direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const scrollAmount = 400;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  }, []);

  if (loading) {
    return (
      <section className="py-16 sm:py-20 bg-white overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex justify-between items-center mb-8 sm:mb-12">
            <div className="h-10 bg-gray-100 rounded w-64 animate-pulse" />
            <div className="hidden sm:flex gap-2">
              <div className="w-12 h-12 rounded-full bg-gray-100 animate-pulse" />
              <div className="w-12 h-12 rounded-full bg-gray-100 animate-pulse" />
            </div>
          </div>
          <div className="flex gap-4 md:gap-6 overflow-hidden">
            {[1, 2, 3].map((i) => (
              <VideoCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!videos || videos.length === 0) {
    return null;
  }

  return (
    <section className="py-16 sm:py-20 bg-white overflow-hidden" data-testid="featured-video-carousel">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center mb-8 sm:mb-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl italic text-gray-900">
              Featured Work
            </h2>
            <p className="text-gray-600 mt-2 text-sm sm:text-base">
              Explore our latest video projects
            </p>
          </motion.div>

          <div className="hidden sm:flex gap-2">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full w-12 h-12 border-gray-200 hover:border-gray-400 disabled:opacity-30"
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              data-testid="carousel-prev"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="rounded-full w-12 h-12 border-gray-200 hover:border-gray-400 disabled:opacity-30"
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              data-testid="carousel-next"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex gap-4 md:gap-6 overflow-x-auto scrollbar-hide pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {videos.map((video, index) => (
            <VideoCard key={video.id} video={video} index={index} />
          ))}
        </div>

        <div className="flex sm:hidden justify-center gap-2 mt-6">
          <Button
            variant="outline"
            size="icon"
            className="rounded-full w-10 h-10 border-gray-200"
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="rounded-full w-10 h-10 border-gray-200"
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
