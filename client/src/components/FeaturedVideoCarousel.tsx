import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, X, Volume2, VolumeX, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";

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

function VideoPreviewModal({ 
  video, 
  isOpen, 
  onClose 
}: { 
  video: FeaturedVideo | null; 
  isOpen: boolean; 
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (isOpen && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  }, [isOpen]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (!document.fullscreenElement) {
        videoRef.current.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen();
      }
    }
  };

  if (!video) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] md:max-w-[90vw] lg:max-w-[85vw] xl:max-w-[80vw] w-full p-0 bg-black border-none overflow-hidden">
        <div className="relative w-full" style={{ aspectRatio: '16/9' }}>
          <video
            ref={videoRef}
            src={video.videoUrl}
            className="w-full h-full object-contain bg-black"
            controls={false}
            autoPlay
            loop
            playsInline
            muted={isMuted}
          />
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center transition-colors z-10"
            data-testid="close-preview"
          >
            <X className="w-5 h-5 text-white" />
          </button>

          <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
            <div className="flex items-end justify-between">
              <div>
                <h3 className="text-white text-xl md:text-2xl lg:text-3xl font-semibold mb-1">
                  {video.brandName}
                </h3>
                <p className="text-white/80 text-sm md:text-base lg:text-lg max-w-2xl">
                  {video.description}
                </p>
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={toggleMute}
                  className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
                  data-testid="toggle-mute"
                >
                  {isMuted ? (
                    <VolumeX className="w-5 h-5 md:w-6 md:h-6 text-white" />
                  ) : (
                    <Volume2 className="w-5 h-5 md:w-6 md:h-6 text-white" />
                  )}
                </button>
                <button
                  onClick={toggleFullscreen}
                  className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
                  data-testid="toggle-fullscreen"
                >
                  <Maximize2 className="w-5 h-5 md:w-6 md:h-6 text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function FullWidthVideoCard({ 
  video, 
  index,
  onPreview 
}: { 
  video: FeaturedVideo; 
  index: number;
  onPreview: (video: FeaturedVideo) => void;
}) {
  const [isHovering, setIsHovering] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  const handleMouseEnter = useCallback(() => {
    if (isTouchDevice) return;
    setIsHovering(true);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  }, [isTouchDevice]);

  const handleMouseLeave = useCallback(() => {
    if (isTouchDevice) return;
    setIsHovering(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [isTouchDevice]);

  const thumbnailUrl = video.thumbnailUrl || video.videoUrl.replace(/\.[^/.]+$/, ".jpg");

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: index * 0.15, duration: 0.5 }}
      className="w-full"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      data-testid={`video-card-${video.id}`}
    >
      <div 
        className="relative w-full overflow-hidden rounded-xl md:rounded-2xl lg:rounded-3xl bg-gray-900 cursor-pointer group"
        style={{ aspectRatio: '16/9' }}
        onClick={() => onPreview(video)}
      >
        <motion.div
          animate={{ scale: isHovering ? 1.03 : 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="absolute inset-0"
        >
          {!isHovering && (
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
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              isHovering ? "opacity-100" : "opacity-0"
            }`}
          />
        </motion.div>

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-300" />

        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <motion.div 
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="w-16 h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center group-hover:bg-white/30 transition-all duration-300 border border-white/30"
            >
              <Play className="w-7 h-7 md:w-8 md:h-8 lg:w-10 lg:h-10 text-white fill-white ml-1" />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 md:p-8 lg:p-10">
          <motion.div
            animate={{ y: isHovering ? -8 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white/90 text-xs md:text-sm mb-3">
              Featured Video
            </span>
            <h3 className="text-white text-xl sm:text-2xl md:text-3xl lg:text-4xl font-semibold mb-2">
              {video.brandName}
            </h3>
            <p className="text-white/80 text-sm sm:text-base md:text-lg max-w-2xl line-clamp-2">
              {video.description}
            </p>
          </motion.div>
        </div>

        <div className="absolute top-4 right-4 md:top-6 md:right-6">
          <span className="text-white/60 text-sm font-medium">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

function HeroVideoSlider({
  videos,
  onPreview
}: {
  videos: FeaturedVideo[];
  onPreview: (video: FeaturedVideo) => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  const currentVideo = videos[currentIndex];

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % videos.length);
  }, [videos.length]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + videos.length) % videos.length);
  }, [videos.length]);

  useEffect(() => {
    if (isHovering && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    } else if (videoRef.current) {
      videoRef.current.pause();
    }
  }, [isHovering, currentIndex]);

  const thumbnailUrl = currentVideo?.thumbnailUrl || currentVideo?.videoUrl?.replace(/\.[^/.]+$/, ".jpg");

  if (!currentVideo) return null;

  return (
    <div 
      className="relative w-full overflow-hidden rounded-xl md:rounded-2xl lg:rounded-3xl bg-gray-900"
      style={{ aspectRatio: '16/9' }}
      onMouseEnter={() => !isTouchDevice && setIsHovering(true)}
      onMouseLeave={() => !isTouchDevice && setIsHovering(false)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentVideo.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0"
        >
          <motion.div
            animate={{ scale: isHovering ? 1.03 : 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="absolute inset-0"
          >
            {!isHovering && (
              <img
                src={thumbnailUrl}
                alt={currentVideo.brandName}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            )}
            
            <video
              ref={videoRef}
              src={currentVideo.videoUrl}
              muted
              loop
              playsInline
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
                isHovering ? "opacity-100" : "opacity-0"
              }`}
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />

      <div 
        className="absolute inset-0 flex items-center justify-center cursor-pointer"
        onClick={() => onPreview(currentVideo)}
      >
        <motion.div 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="w-20 h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center hover:bg-white/30 transition-all duration-300 border border-white/30"
        >
          <Play className="w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 text-white fill-white ml-1" />
        </motion.div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 md:p-8 lg:p-12">
        <motion.div
          key={currentVideo.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white/90 text-xs md:text-sm mb-3">
            Featured Video
          </span>
          <h3 className="text-white text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold mb-2 md:mb-3">
            {currentVideo.brandName}
          </h3>
          <p className="text-white/80 text-sm sm:text-base md:text-lg lg:text-xl max-w-3xl">
            {currentVideo.description}
          </p>
        </motion.div>
      </div>

      {videos.length > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); goToPrev(); }}
            className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 flex items-center justify-center transition-colors z-10"
            data-testid="hero-prev"
          >
            <ChevronLeft className="w-5 h-5 md:w-6 md:h-6 text-white" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); goToNext(); }}
            className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 flex items-center justify-center transition-colors z-10"
            data-testid="hero-next"
          >
            <ChevronRight className="w-5 h-5 md:w-6 md:h-6 text-white" />
          </button>

          <div className="absolute bottom-4 md:bottom-6 right-4 md:right-6 flex gap-2">
            {videos.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => { e.stopPropagation(); setCurrentIndex(idx); }}
                className={`w-2 h-2 md:w-3 md:h-3 rounded-full transition-all duration-300 ${
                  idx === currentIndex 
                    ? 'bg-white w-6 md:w-8' 
                    : 'bg-white/50 hover:bg-white/70'
                }`}
                data-testid={`dot-${idx}`}
              />
            ))}
          </div>
        </>
      )}

      <div className="absolute top-4 right-4 md:top-6 md:right-6">
        <span className="text-white/60 text-sm font-medium">
          {String(currentIndex + 1).padStart(2, '0')} / {String(videos.length).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}

function VideoCardSkeleton() {
  return (
    <div className="w-full">
      <div 
        className="relative overflow-hidden rounded-xl md:rounded-2xl lg:rounded-3xl bg-gray-100 animate-pulse"
        style={{ aspectRatio: '16/9' }}
      >
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 lg:p-10">
          <div className="h-4 bg-gray-200 rounded w-24 mb-3" />
          <div className="h-8 bg-gray-200 rounded w-2/3 mb-2" />
          <div className="h-5 bg-gray-200 rounded w-1/2" />
        </div>
      </div>
    </div>
  );
}

export function FeaturedVideoCarousel({ videos, loading }: FeaturedVideoCarouselProps) {
  const [previewVideo, setPreviewVideo] = useState<FeaturedVideo | null>(null);

  if (loading) {
    return (
      <section className="py-12 sm:py-16 md:py-20 bg-white overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 sm:mb-10 md:mb-12">
            <div className="h-10 bg-gray-100 rounded w-64 animate-pulse mb-2" />
            <div className="h-5 bg-gray-100 rounded w-48 animate-pulse" />
          </div>
          <VideoCardSkeleton />
        </div>
      </section>
    );
  }

  if (!videos || videos.length === 0) {
    return null;
  }

  return (
    <>
      <section className="py-12 sm:py-16 md:py-20 bg-white overflow-hidden" data-testid="featured-video-carousel">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-8 sm:mb-10 md:mb-12"
          >
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl italic text-gray-900">
              Featured Work
            </h2>
            <p className="text-gray-600 mt-2 text-sm sm:text-base md:text-lg">
              Click to watch our latest video projects in full screen
            </p>
          </motion.div>

          <HeroVideoSlider 
            videos={videos} 
            onPreview={setPreviewVideo}
          />

          {videos.length > 1 && (
            <div className="mt-8 md:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {videos.slice(1, 4).map((video, index) => (
                <motion.div
                  key={video.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="relative overflow-hidden rounded-xl bg-gray-900 cursor-pointer group"
                  style={{ aspectRatio: '16/9' }}
                  onClick={() => setPreviewVideo(video)}
                  data-testid={`video-thumb-${video.id}`}
                >
                  <img
                    src={video.thumbnailUrl || video.videoUrl.replace(/\.[^/.]+$/, ".jpg")}
                    alt={video.brandName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-white/30 transition-colors">
                      <Play className="w-5 h-5 md:w-6 md:h-6 text-white fill-white ml-0.5" />
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4">
                    <h4 className="text-white text-sm md:text-base font-medium truncate">
                      {video.brandName}
                    </h4>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <VideoPreviewModal
        video={previewVideo}
        isOpen={!!previewVideo}
        onClose={() => setPreviewVideo(null)}
      />
    </>
  );
}
