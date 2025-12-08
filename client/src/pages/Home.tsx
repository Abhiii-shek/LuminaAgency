import { useState, useEffect, useRef, useCallback } from "react";
import { useWebSocket } from "@/hooks/useWebSocket";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Layout } from "@/components/layout/Layout";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ScrollReveal";
import { HeroGeometric } from "@/components/ui/shape-landing-hero";
import { ClientLogoCarousel } from "@/components/ClientLogoCarousel";
import { CardSkeleton, TestimonialSkeleton } from "@/components/PageSkeleton";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { ImageModal } from "@/components/ImageModal";
import { FeaturedVideoCarousel } from "@/components/FeaturedVideoCarousel";

function ParallaxSection({ children, className = "", speed = 0.3 }: { children: React.ReactNode; className?: string; speed?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });
  const y = useTransform(scrollYProgress, [0, 1], [100 * speed, -100 * speed]);

  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

function ParallaxBackground({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.3, 1, 1, 0.3]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div 
        className="absolute inset-0 pointer-events-none"
        style={{ y }}
      >
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-br from-violet-500/5 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-tl from-rose-500/5 to-transparent rounded-full blur-3xl" />
      </motion.div>
      <motion.div style={{ opacity }} className="relative z-10">
        {children}
      </motion.div>
    </div>
  );
}

interface Service {
  id: string;
  title: string;
  description: string;
  icon?: string;
  imageUrl?: string;
  features?: string[];
  price?: string;
}

interface Testimonial {
  id: string;
  name: string;
  role: string;
  company?: string;
  quote: string;
  avatarUrl?: string;
  rating?: number;
}

interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  image: string;
  isVideo: number;
}

interface FeaturedItem {
  id: string;
  portfolioItemId: string;
  sortOrder: number;
  portfolioItem: PortfolioItem;
}

function FeaturedProjectsSection() {
  const [featuredItems, setFeaturedItems] = useState<FeaturedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<{ image: string; title: string } | null>(null);

  const loadFeaturedItems = useCallback(() => {
    fetch("/api/portfolio/featured")
      .then(res => res.ok ? res.json() : [])
      .then(data => setFeaturedItems(data))
      .catch(() => setFeaturedItems([]))
      .finally(() => setLoading(false));
  }, []);

  const handleDataUpdate = useCallback((entity: string) => {
    if (entity === "featured_portfolio" || entity === "portfolio") {
      loadFeaturedItems();
    }
  }, [loadFeaturedItems]);

  useWebSocket(handleDataUpdate);

  useEffect(() => {
    loadFeaturedItems();
  }, [loadFeaturedItems]);

  if (loading) {
    return (
      <section className="py-12 sm:py-16 relative bg-white">
        <div className="container mx-auto px-4 sm:px-6 md:px-6 lg:px-12 max-w-6xl">
          <div className="flex justify-between items-center mb-6 sm:mb-8">
            <div className="h-8 sm:h-10 w-40 sm:w-56 bg-gray-100 animate-pulse rounded" />
            <div className="h-6 sm:h-7 w-20 sm:w-28 bg-gray-100 animate-pulse rounded hidden sm:block" />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-4 max-w-4xl">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="aspect-[4/3] bg-gray-100 animate-pulse rounded-lg" />
            ))}
          </div>
          <div className="h-6 w-24 bg-gray-100 animate-pulse rounded mx-auto mt-5 sm:hidden" />
        </div>
      </section>
    );
  }

  if (featuredItems.length === 0) return null;

  return (
    <ParallaxBackground className="py-12 sm:py-16 bg-white">
      <div className="container mx-auto px-4 sm:px-6 md:px-6 lg:px-12 max-w-6xl">
        <div className="flex justify-between items-center mb-6 sm:mb-8">
          <ScrollReveal variant="fadeUp">
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-medium text-gray-900 italic">Our Latest Project's</h2>
          </ScrollReveal>
          <ScrollReveal variant="fadeUp" delay={0.1} className="hidden sm:block">
            <Link href="/portfolio">
              <span className="text-gray-500 hover:text-[#009688] transition-colors duration-300 flex items-center gap-2 text-base sm:text-lg md:text-xl font-semibold cursor-pointer group" data-testid="link-see-all-featured">
                See All <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </ScrollReveal>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:gap-4 max-w-4xl">
          {featuredItems.slice(0, 4).map((item, index) => {
            const isLast = index === featuredItems.slice(0, 4).length - 1 && featuredItems.length >= 2;
            
            return (
              <ParallaxSection key={item.id} speed={0.1 + index * 0.05}>
                <ScrollReveal variant="fadeUp" delay={index * 0.1}>
                  <motion.div
                    className="relative overflow-hidden rounded-lg aspect-[4/3] group cursor-pointer"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                    data-testid={`card-featured-project-${item.portfolioItem.id}`}
                  >
                    {item.portfolioItem.isVideo ? (
                      <video
                        src={item.portfolioItem.image}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        onMouseEnter={(e) => e.currentTarget.play()}
                        onMouseLeave={(e) => { e.currentTarget.pause(); e.currentTarget.currentTime = 0; }}
                      />
                    ) : (
                      <img
                        src={item.portfolioItem.image}
                        alt={item.portfolioItem.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onClick={() => !isLast && setSelectedImage({ image: item.portfolioItem.image, title: item.portfolioItem.title })}
                      />
                    )}
                    
                    {isLast && (
                      <Link href="/portfolio">
                        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center transition-all duration-300 hover:bg-black/70 cursor-pointer">
                          <motion.div
                            className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-2 md:mb-3"
                            whileHover={{ scale: 1.1 }}
                          >
                            <ArrowRight className="w-4 h-4 md:w-5 md:h-5 text-white" />
                          </motion.div>
                          <span className="text-white text-sm md:text-base font-medium">See More</span>
                        </div>
                      </Link>
                    )}
                  </motion.div>
                </ScrollReveal>
              </ParallaxSection>
            );
          })}
        </div>

        {/* See All button at bottom for mobile */}
        <ScrollReveal variant="fadeUp" delay={0.2} className="sm:hidden mt-6">
          <Link href="/portfolio">
            <span className="text-gray-500 hover:text-[#009688] transition-colors duration-300 flex items-center justify-center gap-2 text-lg font-semibold cursor-pointer group" data-testid="link-see-all-featured-mobile">
              See All <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </ScrollReveal>
      </div>

      <ImageModal
        isOpen={!!selectedImage}
        image={selectedImage?.image || ""}
        title={selectedImage?.title || ""}
        onClose={() => setSelectedImage(null)}
      />
    </ParallaxBackground>
  );
}

interface FeaturedVideo {
  id: string;
  brandName: string;
  description: string;
  videoUrl: string;
  thumbnailUrl?: string | null;
  sortOrder?: number;
}

function FeaturedVideosSection() {
  const [videos, setVideos] = useState<FeaturedVideo[]>([]);
  const [loading, setLoading] = useState(true);

  const loadVideos = useCallback(() => {
    fetch("/api/featured-videos")
      .then(res => res.ok ? res.json() : [])
      .then(data => setVideos(data))
      .catch(() => setVideos([]))
      .finally(() => setLoading(false));
  }, []);

  const handleDataUpdate = useCallback((entity: string) => {
    if (entity === "featured_videos") {
      loadVideos();
    }
  }, [loadVideos]);

  useWebSocket(handleDataUpdate);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  if (!loading && videos.length === 0) {
    return null;
  }

  return <FeaturedVideoCarousel videos={videos} loading={loading} />;
}

function TestimonialsSection({ testimonials, loading }: { testimonials: Testimonial[]; loading: boolean }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 400;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    checkScroll();
    const ref = scrollRef.current;
    if (ref) {
      ref.addEventListener('scroll', checkScroll);
      return () => ref.removeEventListener('scroll', checkScroll);
    }
  }, [testimonials]);

  if (loading) {
    return (
      <section className="py-12 sm:py-16 relative bg-white">
        <div className="container mx-auto px-4 sm:px-6 md:px-6 lg:px-12 max-w-6xl">
          <div className="flex justify-between items-center mb-6 sm:mb-8">
            <div className="h-8 sm:h-10 w-48 sm:w-64 bg-gray-100 animate-pulse rounded" />
            <div className="flex gap-2">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-100 animate-pulse rounded-full" />
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-100 animate-pulse rounded-full" />
            </div>
          </div>
          <div className="flex gap-4 sm:gap-6 overflow-hidden">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex-shrink-0 w-[75vw] min-w-[260px] max-w-[280px] sm:w-64 sm:min-w-0 sm:max-w-none md:w-72">
                <div className="aspect-[4/3] bg-gray-100 animate-pulse rounded-lg mb-3 sm:mb-4" />
                <div className="h-4 sm:h-5 w-28 sm:w-32 bg-gray-100 animate-pulse rounded mb-2" />
                <div className="h-3 sm:h-4 w-40 sm:w-48 bg-gray-100 animate-pulse rounded" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (testimonials.length === 0) {
    return (
      <section className="py-12 sm:py-16 relative bg-white">
        <div className="container mx-auto px-4 sm:px-6 md:px-6 lg:px-12 max-w-6xl">
          <ScrollReveal variant="fadeUp">
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-medium text-gray-900 italic mb-6 sm:mb-8">What they say about us</h2>
          </ScrollReveal>
          <p className="text-gray-500 text-center py-6 sm:py-8 text-sm sm:text-base">Testimonials coming soon...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 sm:py-16 relative bg-white">
      <div className="container mx-auto px-4 sm:px-6 md:px-6 lg:px-12 max-w-6xl">
        <div className="flex justify-between items-center mb-6 sm:mb-8">
          <ScrollReveal variant="fadeUp">
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-medium text-gray-900 italic">What they say about us</h2>
          </ScrollReveal>
          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-colors ${
                canScrollLeft 
                  ? 'border-gray-300 hover:border-[#009688] hover:text-[#009688]' 
                  : 'border-gray-200 text-gray-300 cursor-not-allowed'
              }`}
              data-testid="button-testimonial-prev"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-colors ${
                canScrollRight 
                  ? 'border-[#110a29] bg-[#110a29] text-white hover:bg-[#1a1040]' 
                  : 'border-gray-200 bg-gray-100 text-gray-300 cursor-not-allowed'
              }`}
              data-testid="button-testimonial-next"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </motion.button>
          </div>
        </div>

        <div 
          ref={scrollRef}
          className="flex gap-4 sm:gap-6 overflow-x-auto scrollbar-hide pb-4 -mx-4 px-4 snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {testimonials.map((testimonial, index) => (
            <ScrollReveal key={testimonial.id} variant="fadeUp" delay={index * 0.1}>
              <motion.div 
                className="flex-shrink-0 w-[75vw] min-w-[260px] max-w-[280px] sm:w-64 sm:min-w-0 sm:max-w-none md:w-72 snap-start"
                whileHover={{ y: -5 }}
                transition={{ duration: 0.3 }}
              >
                <div className="aspect-[4/3] rounded-lg overflow-hidden mb-3 sm:mb-4 bg-gray-100">
                  {testimonial.avatarUrl ? (
                    <img 
                      src={testimonial.avatarUrl} 
                      alt={testimonial.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                      <span className="text-4xl sm:text-5xl font-serif text-gray-400">{testimonial.name.charAt(0)}</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-1 sm:mb-2 gap-0.5 sm:gap-0">
                  <h3 className="font-semibold text-gray-900 text-lg sm:text-xl">{testimonial.name}</h3>
                  <span className="text-gray-500 text-xs sm:text-sm">{testimonial.role}{testimonial.company && ` ${testimonial.company}`}</span>
                </div>
                <p className="text-gray-600 text-xs sm:text-sm leading-relaxed line-clamp-3 sm:line-clamp-4">{testimonial.quote}</p>
              </motion.div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const [services, setServices] = useState<Service[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [servRes, testRes] = await Promise.all([
        fetch("/api/services"),
        fetch("/api/testimonials")
      ]);
      
      if (servRes.ok) setServices(await servRes.json());
      if (testRes.ok) setTestimonials(await testRes.json());
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDataUpdate = useCallback((entity: string) => {
    if (entity === "services" || entity === "testimonials") {
      loadData();
    }
  }, [loadData]);

  useWebSocket(handleDataUpdate);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <Layout>
      <SEO />
      <div className="relative">
        <HeroGeometric
          title1="Relate to our creative designs that"
          title2="are beyond your expectations"
          subtitle="Leading digital agency with solid design and development expertise."
        />
      </div>

      <ParallaxBackground className="py-12 sm:py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6 md:px-6 lg:px-12 relative z-10 max-w-6xl">
          <ScrollReveal variant="fadeUp" className="mb-6 sm:mb-10">
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-medium text-gray-900 italic">What We're Good At</h2>
          </ScrollReveal>

          {loading ? (
            <div className="space-y-6 sm:space-y-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-20 sm:h-24 bg-gray-100 animate-pulse rounded-lg" />
              ))}
            </div>
          ) : services.length === 0 ? (
            <ScrollReveal variant="fadeUp">
              <div className="text-center py-8 sm:py-12">
                <p className="text-gray-500 text-sm sm:text-base">Services coming soon...</p>
              </div>
            </ScrollReveal>
          ) : (
            <div>
              {services.slice(0, 4).map((service, index) => (
                <ScrollReveal key={service.id} variant="fadeUp" delay={index * 0.1}>
                  <motion.div 
                    className="group border-t border-gray-200 py-4 sm:py-6 md:py-8"
                    whileHover={{ backgroundColor: "rgba(139, 92, 246, 0.02)" }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-center md:gap-8">
                      <div className="flex items-start gap-3 sm:gap-4 md:items-center md:gap-8 flex-1">
                        <span className="text-xs sm:text-sm text-gray-400 font-medium w-6 sm:w-8 flex-shrink-0">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        
                        <div className="flex-1 md:flex md:items-center md:gap-8">
                          <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 group-hover:text-violet-600 transition-colors md:w-48 md:flex-shrink-0">
                            {service.title}
                          </h3>
                          
                          <p className="text-gray-500 text-xs sm:text-sm leading-relaxed mt-1 md:mt-0 md:flex-1 md:max-w-md">
                            {service.description}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex justify-end ml-9 sm:ml-12 md:ml-0">
                        <Link href="/services">
                          <div className="relative group/arrow">
                            <motion.div
                              whileHover={{ scale: 1.1, x: 3 }}
                              whileTap={{ scale: 0.95 }}
                              className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-full border border-gray-300 flex items-center justify-center hover:border-violet-500 hover:bg-violet-50 transition-colors cursor-pointer flex-shrink-0"
                            >
                              <ArrowRight className="w-4 h-4 md:w-5 md:h-5 text-gray-600 group-hover:text-violet-600 transition-colors" />
                            </motion.div>
                            
                            {service.imageUrl && (
                              <div className="absolute bottom-full right-0 mb-3 opacity-0 group-hover/arrow:opacity-100 transition-all duration-300 pointer-events-none z-50 transform translate-y-2 group-hover/arrow:translate-y-0 hidden sm:block">
                                <div className="w-48 h-32 rounded-xl overflow-hidden shadow-2xl border border-gray-200 bg-white">
                                  <img 
                                    src={service.imageUrl} 
                                    alt={service.title}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="absolute -bottom-1 right-4 w-3 h-3 bg-white border-r border-b border-gray-200 transform rotate-45" />
                              </div>
                            )}
                          </div>
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                </ScrollReveal>
              ))}
              <div className="border-t border-gray-200" />
            </div>
          )}
        </div>
      </ParallaxBackground>

      <FeaturedProjectsSection />

      <FeaturedVideosSection />

      <ClientLogoCarousel />

      <TestimonialsSection testimonials={testimonials} loading={loading} />

      <section className="py-12 sm:py-16 relative overflow-hidden bg-white border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 md:px-6 lg:px-12 text-center relative z-10 max-w-6xl">
          <ScrollReveal variant="scale">
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-medium mb-4 sm:mb-6 text-gray-900">Ready to Elevate Your Brand?</h2>
            <p className="text-sm sm:text-base md:text-lg text-gray-600 max-w-xl sm:max-w-2xl mx-auto mb-6 sm:mb-10 px-2">
              Let's create something extraordinary together. Contact us today for a free consultation.
            </p>
            <div className="flex justify-center">
              <Link href="/contact">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button size="lg" className="rounded-full px-6 sm:px-10 h-12 sm:h-14 text-base sm:text-lg bg-[#110a29] hover:bg-[#1a1040] border-2 border-[#110a29] hover:border-[#3d2a6d] shadow-xl shadow-[#110a29]/30 hover:shadow-[#110a29]/50 transition-all duration-300">
                    Get Started Today
                  </Button>
                </motion.div>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </Layout>
  );
}
