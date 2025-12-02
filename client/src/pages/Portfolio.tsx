import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { ScrollReveal } from "@/components/ScrollReveal";
import { useState } from "react";
import { DynamicImageGallery } from "@/components/ui/dynamic-image-gallery";

export default function Portfolio() {
  const [serviceFilter, setServiceFilter] = useState("all");

  // Filter function
  const shouldShowService = (service: string) => {
    return serviceFilter === "all" || serviceFilter === service;
  };

  const graphicDesignItems = [
    { title: "Mockup Design 1", image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=1000&auto=format&fit=crop" },
    { title: "Mockup Design 2", image: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1000&auto=format&fit=crop" },
    { title: "Wedding Save the Date 1", image: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1000&auto=format&fit=crop" },
    { title: "Wedding Save the Date 2", image: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1000&auto=format&fit=crop" },
    { title: "Social Media Post 1", image: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=1000&auto=format&fit=crop" },
    { title: "Social Media Post 2", image: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=1000&auto=format&fit=crop" },
    { title: "Brand Identity", image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=1000&auto=format&fit=crop" },
    { title: "Typography Design", image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=1000&auto=format&fit=crop" },
  ];

  const videoEditingItems = [
    { title: "Logo Reveal Animation", image: "https://images.unsplash.com/photo-1598679847173-9a6bb83b94ae?q=80&w=1000&auto=format&fit=crop" },
    { title: "Brand Motion Graphics", image: "https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=1000&auto=format&fit=crop" },
    { title: "Commercial Reel", image: "https://images.unsplash.com/photo-1604356209793-fca674dca977?q=80&w=1000&auto=format&fit=crop" },
    { title: "Instagram Reel", image: "https://images.unsplash.com/photo-1633356122544-f134324ef6db?q=80&w=1000&auto=format&fit=crop" },
    { title: "TikTok Content", image: "https://images.unsplash.com/photo-1611339555312-e607c90352fd?q=80&w=1000&auto=format&fit=crop" },
    { title: "Promotional Video", image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?q=80&w=1000&auto=format&fit=crop" },
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <div className="relative py-24 border-b border-white/[0.08]">
        <div className="absolute inset-0 bg-[#030303]" />
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-rose-500/[0.05] blur-3xl" />
        
        <div className="container px-4 md:px-6 text-center relative z-10">
          <ScrollReveal variant="fadeUp">
            <h1 className="font-serif text-6xl font-medium mb-4 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
              Our Portfolio
            </h1>
            <p className="text-lg text-white/60 max-w-2xl mx-auto">
              Explore our latest graphic design and video editing work. Click any image to view in full detail.
            </p>
          </ScrollReveal>
        </div>
      </div>

      {/* Service Filter */}
      <div className="container px-4 md:px-6 py-12">
        <ScrollReveal variant="fadeIn">
          <div className="flex flex-wrap justify-center gap-3">
            {[
              { value: "all", label: "All Services" },
              { value: "graphic", label: "Graphic Design" },
              { value: "video", label: "Video Editing" }
            ].map((filter) => (
              <motion.button
                key={filter.value}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setServiceFilter(filter.value)}
                className={`px-6 py-2.5 rounded-full font-medium transition-all border ${
                  serviceFilter === filter.value
                    ? "bg-white text-black border-white shadow-[0_0_20px_-5px_rgba(255,255,255,0.3)]"
                    : "bg-transparent text-white/60 border-white/[0.1] hover:border-white/30 hover:text-white"
                }`}
              >
                {filter.label}
              </motion.button>
            ))}
          </div>
        </ScrollReveal>
      </div>

      {/* Content Section */}
      <div className="container px-4 md:px-6 py-24">
        {/* Graphic Design Section */}
        {shouldShowService("graphic") && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mb-32"
        >
          <div className="mb-12">
            <h2 className="font-serif text-5xl font-medium mb-2 text-white">Graphic Design</h2>
            <div className="w-20 h-1 bg-gradient-to-r from-indigo-500 to-rose-500 rounded-full" />
          </div>
          <DynamicImageGallery 
            items={graphicDesignItems.map(item => ({
              ...item,
              id: item.title
            }))} 
          />
        </motion.div>
        )}

        {/* Video Editing Section */}
        {shouldShowService("video") && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-32"
        >
          <div className="mb-12">
            <h2 className="font-serif text-5xl font-medium mb-2 text-white">Video Editing</h2>
            <div className="w-20 h-1 bg-gradient-to-r from-indigo-500 to-rose-500 rounded-full" />
          </div>
          <DynamicImageGallery 
            items={videoEditingItems.map(item => ({
              ...item,
              id: item.title
            }))} 
          />
        </motion.div>
        )}
      </div>
    </Layout>
  );
}
