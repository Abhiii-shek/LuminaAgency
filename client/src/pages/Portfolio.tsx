import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Play, Loader2 } from "lucide-react";
import { VideoModal } from "@/components/VideoPlayer";

interface PortfolioCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parentId?: string | null;
}

interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  subCategoryId?: string | null;
  image: string;
  client?: string;
  isVideo: number;
  createdAt?: string;
}

const detectVideoUrl = (url: string): { type: 'youtube' | 'vimeo' | 'drive' | 'direct' | 'invalid'; embedUrl: string | null; thumbnail: string | null } => {
  if (!url) return { type: 'invalid', embedUrl: null, thumbnail: null };
  
  const youtubeMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (youtubeMatch) {
    const videoId = youtubeMatch[1];
    return {
      type: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1`,
      thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
    };
  }
  
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    const videoId = vimeoMatch[1];
    return {
      type: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${videoId}?autoplay=1`,
      thumbnail: null
    };
  }
  
  const driveMatch = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([a-zA-Z0-9_-]+)/);
  if (driveMatch) {
    const fileId = driveMatch[1];
    return {
      type: 'drive',
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      thumbnail: `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`
    };
  }
  
  if (url.match(/\.(mp4|webm|mov|avi)(\?.*)?$/i) || url.includes('/objects/')) {
    return { type: 'direct', embedUrl: url, thumbnail: null };
  }
  
  return { type: 'invalid', embedUrl: null, thumbnail: null };
};

export default function Portfolio() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [activeSubCategory, setActiveSubCategory] = useState<string>("all");
  const [categories, setCategories] = useState<PortfolioCategory[]>([]);
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<PortfolioItem | null>(null);
  const [hoveredVideoId, setHoveredVideoId] = useState<string | null>(null);

  const mainCategories = categories.filter(c => !c.parentId);
  const getSubCategories = (parentId: string) => categories.filter(c => c.parentId === parentId);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [catRes, portRes] = await Promise.all([
        fetch("/api/portfolio-categories"),
        fetch("/api/portfolio")
      ]);
      
      if (catRes.ok) setCategories(await catRes.json());
      if (portRes.ok) setPortfolioItems(await portRes.json());
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredItems = () => {
    if (activeCategory === "all") return portfolioItems;
    let filtered = portfolioItems.filter(i => i.category === activeCategory);
    if (activeSubCategory !== "all") {
      filtered = filtered.filter(i => i.subCategoryId === activeSubCategory);
    }
    return filtered;
  };

  const handleCategoryChange = (slug: string) => {
    setActiveCategory(slug);
    setActiveSubCategory("all");
  };

  const getSubCategoryName = (subCategoryId: string) => {
    const subCat = categories.find(c => c.id === subCategoryId);
    return subCat?.name || "";
  };

  const getCategoryBadgeColor = (categorySlug: string) => {
    const colors = [
      "bg-cyan-500/20 text-cyan-400 border-cyan-500/50",
      "bg-purple-500/20 text-purple-400 border-purple-500/50",
      "bg-amber-500/20 text-amber-400 border-amber-500/50",
      "bg-rose-500/20 text-rose-400 border-rose-500/50",
      "bg-emerald-500/20 text-emerald-400 border-emerald-500/50",
    ];
    const index = categories.findIndex(c => c.slug === categorySlug);
    return colors[index % colors.length];
  };

  const getCategoryName = (slug: string) => {
    const cat = categories.find(c => c.slug === slug);
    return cat?.name || slug;
  };

  const filteredPortfolio = getFilteredItems();

  return (
    <Layout>
      {/* Hero Section */}
      <div className="relative py-24 border-b border-white/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/[0.03] via-transparent to-purple-500/[0.03]" />
        
        <div className="container px-4 md:px-6 text-center relative z-10">
          <ScrollReveal variant="fadeUp">
            <h1 className="font-serif text-5xl md:text-6xl font-medium mb-4 text-white">
              Our Portfolio
            </h1>
            <p className="text-lg text-white/60 max-w-2xl mx-auto">
              Explore our work across all our creative services.
            </p>
          </ScrollReveal>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="relative py-12 border-b border-white/[0.08]">
        <div className="container px-4 md:px-6 relative z-10">
          <ScrollReveal variant="fadeUp">
            {/* Main Categories */}
            <div className="flex flex-wrap justify-center gap-4 mb-6">
              <motion.button
                onClick={() => handleCategoryChange("all")}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                data-testid="filter-all"
                className={`px-6 py-2 rounded-full font-medium transition-all duration-300 border ${
                  activeCategory === "all"
                    ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/50 shadow-lg shadow-cyan-500/20"
                    : "bg-white/[0.03] text-white/60 border-white/[0.1] hover:text-white hover:border-white/[0.2]"
                }`}
              >
                All Projects
              </motion.button>
              {mainCategories.map((cat) => (
                <motion.button
                  key={cat.id}
                  onClick={() => handleCategoryChange(cat.slug)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  data-testid={`filter-${cat.slug}`}
                  className={`px-6 py-2 rounded-full font-medium transition-all duration-300 border ${
                    activeCategory === cat.slug
                      ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/50 shadow-lg shadow-cyan-500/20"
                      : "bg-white/[0.03] text-white/60 border-white/[0.1] hover:text-white hover:border-white/[0.2]"
                  }`}
                >
                  {cat.name}
                </motion.button>
              ))}
            </div>
            
            {/* Sub-Categories (show when a main category is selected) */}
            {activeCategory !== "all" && (() => {
              const mainCat = mainCategories.find(c => c.slug === activeCategory);
              const subCats = mainCat ? getSubCategories(mainCat.id) : [];
              if (subCats.length === 0) return null;
              return (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-wrap justify-center gap-3"
                >
                  <motion.button
                    onClick={() => setActiveSubCategory("all")}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    data-testid="subfilter-all"
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 border ${
                      activeSubCategory === "all"
                        ? "bg-purple-500/20 text-purple-400 border-purple-500/50"
                        : "bg-white/[0.02] text-white/50 border-white/[0.08] hover:text-white/70"
                    }`}
                  >
                    All {mainCat?.name}
                  </motion.button>
                  {subCats.map((subCat) => (
                    <motion.button
                      key={subCat.id}
                      onClick={() => setActiveSubCategory(subCat.id)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      data-testid={`subfilter-${subCat.slug}`}
                      className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 border ${
                        activeSubCategory === subCat.id
                          ? "bg-purple-500/20 text-purple-400 border-purple-500/50"
                          : "bg-white/[0.02] text-white/50 border-white/[0.08] hover:text-white/70"
                      }`}
                    >
                      {subCat.name}
                    </motion.button>
                  ))}
                </motion.div>
              );
            })()}
          </ScrollReveal>
        </div>
      </div>

      {/* Portfolio Grid */}
      <div className="relative py-24">
        <div className="absolute inset-0 bg-[#030303]" />
        <div className="container px-4 md:px-6 relative z-10">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
            </div>
          ) : filteredPortfolio.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-white/[0.03] border border-white/[0.08] flex items-center justify-center">
                <svg className="w-10 h-10 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-white/80 mb-2">Portfolio Coming Soon</h3>
              <p className="text-white/50 max-w-md mx-auto">
                We're curating our best work. Check back soon to see our latest projects.
              </p>
            </div>
          ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredPortfolio.map((item, index) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                data-testid={`portfolio-item-${item.id}`}
                className="group relative overflow-hidden rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-cyan-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/20 hover:-translate-y-2"
                onClick={() => item.isVideo === 1 && setSelectedVideo(item)}
                onMouseEnter={() => item.isVideo === 1 && setHoveredVideoId(item.id)}
                onMouseLeave={() => setHoveredVideoId(null)}
              >
                {/* Image/Video Container */}
                <div className="relative h-72 overflow-hidden bg-gradient-to-br from-cyan-500/10 to-purple-500/10 cursor-pointer">
                  {item.isVideo === 1 ? (
                    (() => {
                      const videoInfo = detectVideoUrl(item.image);
                      const isExternal = videoInfo.type === 'youtube' || videoInfo.type === 'vimeo' || videoInfo.type === 'drive';
                      
                      if (isExternal && videoInfo.thumbnail) {
                        return (
                          <>
                            <img
                              src={videoInfo.thumbnail}
                              alt={item.title}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/placeholder.svg';
                              }}
                            />
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <motion.div
                                initial={{ scale: 0.8, opacity: 0.8 }}
                                animate={{ 
                                  scale: hoveredVideoId === item.id ? 0.9 : 1,
                                  opacity: hoveredVideoId === item.id ? 0.6 : 0.9 
                                }}
                                className={`${videoInfo.type === 'youtube' ? 'bg-red-600' : videoInfo.type === 'vimeo' ? 'bg-blue-500' : 'bg-yellow-500'} backdrop-blur-sm rounded-full p-4 shadow-lg`}
                              >
                                <Play className="w-8 h-8 text-white fill-white" />
                              </motion.div>
                            </div>
                            {videoInfo.type && (
                              <span className={`absolute top-2 right-2 text-xs px-2 py-1 rounded ${
                                videoInfo.type === 'youtube' ? 'bg-red-600' : 
                                videoInfo.type === 'vimeo' ? 'bg-blue-500' : 'bg-yellow-500'
                              } text-white font-medium`}>
                                {videoInfo.type === 'youtube' ? 'YouTube' : videoInfo.type === 'vimeo' ? 'Vimeo' : 'Drive'}
                              </span>
                            )}
                          </>
                        );
                      }
                      
                      if (isExternal && !videoInfo.thumbnail) {
                        return (
                          <>
                            <div className="w-full h-full bg-gradient-to-br from-blue-900/50 to-purple-900/50 flex items-center justify-center">
                              <div className="text-center">
                                <div className={`${videoInfo.type === 'vimeo' ? 'bg-blue-500' : 'bg-yellow-500'} rounded-full p-6 mb-2 inline-block`}>
                                  <Play className="w-12 h-12 text-white fill-white" />
                                </div>
                                <p className="text-white/70 text-sm">{videoInfo.type === 'vimeo' ? 'Vimeo Video' : 'Google Drive Video'}</p>
                              </div>
                            </div>
                          </>
                        );
                      }
                      
                      return (
                        <>
                          {hoveredVideoId === item.id ? (
                            <video
                              src={item.image}
                              className="w-full h-full object-cover"
                              autoPlay
                              muted
                              loop
                              playsInline
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-purple-900/50 to-cyan-900/50 flex items-center justify-center">
                              <video
                                src={item.image}
                                className="w-full h-full object-cover"
                                muted
                                playsInline
                                preload="metadata"
                              />
                            </div>
                          )}
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <motion.div
                              initial={{ scale: 0.8, opacity: 0.8 }}
                              animate={{ 
                                scale: hoveredVideoId === item.id ? 0.9 : 1,
                                opacity: hoveredVideoId === item.id ? 0.6 : 0.9 
                              }}
                              className="bg-cyan-500/80 backdrop-blur-sm rounded-full p-4 shadow-lg shadow-cyan-500/40"
                            >
                              <Play className="w-8 h-8 text-white fill-white" />
                            </motion.div>
                          </div>
                        </>
                      );
                    })()
                  ) : (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  )}
                  
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0e27] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-semibold text-white group-hover:text-cyan-400 transition-colors flex-1">
                      {item.title}
                    </h3>
                  </div>
                  
                  {item.client && (
                    <p className="text-sm text-white/50 mb-3">
                      {item.client}
                    </p>
                  )}
                  
                  <div className="flex flex-wrap gap-2">
                    <span 
                      data-testid={`badge-${item.id}`}
                      className={`inline-block px-3 py-1 rounded-full text-xs font-medium border transition-all ${getCategoryBadgeColor(item.category)}`}
                    >
                      {getCategoryName(item.category)}
                    </span>
                    {item.subCategoryId && (
                      <span 
                        data-testid={`subbadge-${item.id}`}
                        className="inline-block px-3 py-1 rounded-full text-xs font-medium border bg-purple-500/20 text-purple-400 border-purple-500/50"
                      >
                        {getSubCategoryName(item.subCategoryId)}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
          )}
        </div>
      </div>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-cyan-500/5 via-transparent to-purple-500/5 border-t border-white/[0.08]">
        <div className="container px-4 md:px-6">
          <ScrollReveal variant="scale" className="text-center max-w-2xl mx-auto">
            <h2 className="font-serif text-4xl font-medium mb-4 text-white">Ready to Start Your Project?</h2>
            <p className="text-white/60 mb-8">
              Let's discuss your next big idea and how we can bring it to life with exceptional design and execution.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Video Modal */}
      {selectedVideo && (
        <VideoModal
          src={selectedVideo.image}
          isOpen={!!selectedVideo}
          onClose={() => setSelectedVideo(null)}
          title={selectedVideo.title}
        />
      )}
    </Layout>
  );
}
