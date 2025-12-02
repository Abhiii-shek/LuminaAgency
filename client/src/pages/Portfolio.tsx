import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Play, Loader2 } from "lucide-react";

type CategoryType = "all" | "web" | "graphic" | "video";

interface PortfolioItem {
  id: string;
  title: string;
  category: "web" | "graphic" | "video";
  image: string;
  client?: string;
  isVideo: number;
  createdAt?: string;
}

// Default mock data for initial load
const defaultPortfolioItems: PortfolioItem[] = [
  { id: "1", title: "E-Commerce Platform", category: "web", image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=800&auto=format&fit=crop", client: "Fashion Retail Co.", isVideo: 0 },
  { id: "2", title: "Corporate Website", category: "web", image: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=800&auto=format&fit=crop", client: "Tech Startup", isVideo: 0 },
  { id: "3", title: "SaaS Dashboard", category: "web", image: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=800&auto=format&fit=crop", client: "Analytics Company", isVideo: 0 },
  { id: "4", title: "Mobile App Landing", category: "web", image: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=800&auto=format&fit=crop", client: "Fintech Startup", isVideo: 0 },
  { id: "5", title: "Restaurant Website", category: "web", image: "https://images.unsplash.com/photo-1598679847173-9a6bb83b94ae?q=80&w=800&auto=format&fit=crop", client: "Fine Dining", isVideo: 0 },
  { id: "6", title: "Portfolio Site", category: "web", image: "https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=800&auto=format&fit=crop", client: "Creative Studio", isVideo: 0 },
  { id: "7", title: "Brand Identity", category: "graphic", image: "https://images.unsplash.com/photo-1604356209793-fca674dca977?q=80&w=800&auto=format&fit=crop", client: "Wellness Brand", isVideo: 0 },
  { id: "8", title: "Packaging Design", category: "graphic", image: "https://images.unsplash.com/photo-1633356122544-f134324ef6db?q=80&w=800&auto=format&fit=crop", client: "Beverage Company", isVideo: 0 },
  { id: "9", title: "Marketing Poster", category: "graphic", image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=800&auto=format&fit=crop", client: "Event Agency", isVideo: 0 },
  { id: "10", title: "Social Media Campaign", category: "graphic", image: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=800&auto=format&fit=crop", client: "Fashion Brand", isVideo: 0 },
  { id: "11", title: "Annual Report Design", category: "graphic", image: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=800&auto=format&fit=crop", client: "Corporate Client", isVideo: 0 },
  { id: "12", title: "Illustration Series", category: "graphic", image: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=800&auto=format&fit=crop", client: "Publishing House", isVideo: 0 },
  { id: "13", title: "Product Commercial", category: "video", image: "https://images.unsplash.com/photo-1598679847173-9a6bb83b94ae?q=80&w=800&auto=format&fit=crop", client: "Tech Product", isVideo: 1 },
  { id: "14", title: "Corporate Video", category: "video", image: "https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=800&auto=format&fit=crop", client: "Enterprise Company", isVideo: 1 },
  { id: "15", title: "Social Media Reel", category: "video", image: "https://images.unsplash.com/photo-1604356209793-fca674dca977?q=80&w=800&auto=format&fit=crop", client: "Influencer", isVideo: 1 },
  { id: "16", title: "Event Highlight", category: "video", image: "https://images.unsplash.com/photo-1633356122544-f134324ef6db?q=80&w=800&auto=format&fit=crop", client: "Event Company", isVideo: 1 },
  { id: "17", title: "Documentary", category: "video", image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=800&auto=format&fit=crop", client: "Media Production", isVideo: 1 },
  { id: "18", title: "Animation Sequence", category: "video", image: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=800&auto=format&fit=crop", client: "Studio Partner", isVideo: 1 },
];

export default function Portfolio() {
  const [activeCategory, setActiveCategory] = useState<CategoryType>("all");
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>(defaultPortfolioItems);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPortfolio();
  }, []);

  const loadPortfolio = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/portfolio");
      if (response.ok) {
        const items = await response.json();
        if (items.length > 0) {
          setPortfolioItems(items);
        }
      }
    } catch (error) {
      console.error("Failed to load portfolio items:", error);
      // Use default items if API fails
    } finally {
      setLoading(false);
    }
  };

  const getFilteredItems = () => {
    if (activeCategory === "all") return portfolioItems;
    if (activeCategory === "web") return portfolioItems.filter(i => i.category === "web");
    if (activeCategory === "graphic") return portfolioItems.filter(i => i.category === "graphic");
    if (activeCategory === "video") return portfolioItems.filter(i => i.category === "video");
    return portfolioItems;
  };

  const categories = [
    { id: "all", label: "All Projects", color: "text-cyan-400" },
    { id: "web", label: "Website Design", color: "text-cyan-400" },
    { id: "graphic", label: "Graphic Design", color: "text-purple-400" },
    { id: "video", label: "Video Editing", color: "text-amber-400" },
  ];

  const getCategoryBadgeColor = (category: string) => {
    if (category === "web") return "bg-cyan-500/20 text-cyan-400 border-cyan-500/50";
    if (category === "graphic") return "bg-purple-500/20 text-purple-400 border-purple-500/50";
    if (category === "video") return "bg-amber-500/20 text-amber-400 border-amber-500/50";
    return "bg-cyan-500/20 text-cyan-400 border-cyan-500/50";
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
              Explore our work across Web Design, Graphic Design, and Video Editing.
            </p>
          </ScrollReveal>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="relative py-12 border-b border-white/[0.08]">
        <div className="container px-4 md:px-6 relative z-10">
          <ScrollReveal variant="fadeUp">
            <div className="flex flex-wrap justify-center gap-4">
              {categories.map((cat) => (
                <motion.button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id as CategoryType)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  data-testid={`filter-${cat.id}`}
                  className={`px-6 py-2 rounded-full font-medium transition-all duration-300 border ${
                    activeCategory === cat.id
                      ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/50 shadow-lg shadow-cyan-500/20"
                      : "bg-white/[0.03] text-white/60 border-white/[0.1] hover:text-white hover:border-white/[0.2]"
                  }`}
                >
                  {cat.label}
                </motion.button>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </div>

      {/* Portfolio Grid */}
      <div className="relative py-24">
        <div className="absolute inset-0 bg-[#030303]" />
        <div className="container px-4 md:px-6 relative z-10">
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
              >
                {/* Image Container */}
                <div className="relative h-72 overflow-hidden bg-gradient-to-br from-cyan-500/10 to-purple-500/10">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0e27] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  {/* Play Button for Videos */}
                  {item.isVideo === 1 && (
                    <motion.div
                      initial={{ scale: 0 }}
                      whileHover={{ scale: 1 }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <div className="bg-cyan-500/80 backdrop-blur-sm rounded-full p-4 shadow-lg shadow-cyan-500/40">
                        <Play className="w-8 h-8 text-white fill-white" />
                      </div>
                    </motion.div>
                  )}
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
                  
                  <div>
                    <span 
                      data-testid={`badge-${item.id}`}
                      className={`inline-block px-3 py-1 rounded-full text-xs font-medium border transition-all ${getCategoryBadgeColor(item.category)}`}
                    >
                      {item.category === "web" && "Web Design"}
                      {item.category === "graphic" && "Graphic Design"}
                      {item.category === "video" && "Video Editing"}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {filteredPortfolio.length === 0 && (
            <div className="text-center py-12">
              <p className="text-white/60 text-lg">No projects found in this category.</p>
            </div>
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
    </Layout>
  );
}
