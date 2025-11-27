import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { useState } from "react";
import { Button } from "@/components/ui/button";

// Using placeholders for portfolio items
const projects = [
  { id: 1, title: "Aura Cosmetics", category: "Web Development", image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop", size: "large" },
  { id: 2, title: "Vertex Tech", category: "Graphic Design", image: "https://images.unsplash.com/photo-1558655146-d09347e0c766?q=80&w=1000&auto=format&fit=crop", size: "small" },
  { id: 3, title: "EcoLife", category: "Branding", image: "https://images.unsplash.com/photo-1600607686527-6fb886090705?q=80&w=1000&auto=format&fit=crop", size: "small" },
  { id: 4, title: "Neon Dreams", category: "Video Editing", image: "https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=1000&auto=format&fit=crop", size: "wide" },
  { id: 5, title: "Modern Living", category: "Web Development", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4f9d?q=80&w=1000&auto=format&fit=crop", size: "small" },
  { id: 6, title: "Urban Coffee", category: "Branding", image: "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=1000&auto=format&fit=crop", size: "large" },
];

const categories = ["All", "Web Development", "Graphic Design", "Video Editing", "Branding"];

export default function Portfolio() {
  const [filter, setFilter] = useState("All");

  const filteredProjects = filter === "All" 
    ? projects 
    : projects.filter(p => p.category === filter);

  return (
    <Layout>
      <div className="bg-secondary/30 py-20">
        <div className="container px-4 md:px-6 text-center">
          <h1 className="font-serif text-5xl font-medium mb-4">Selected Works</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            A showcase of our finest projects and creative endeavors.
          </p>
          
          <div className="flex flex-wrap justify-center gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 
                  ${filter === cat 
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' 
                    : 'bg-white text-muted-foreground hover:bg-white/80'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container px-4 md:px-6 py-12">
        <motion.div 
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-[300px]"
        >
          {filteredProjects.map((project) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              key={project.id}
              className={`group relative rounded-2xl overflow-hidden bg-muted ${
                project.size === 'wide' ? 'md:col-span-2' : 
                project.size === 'large' ? 'row-span-2' : ''
              }`}
            >
              <img 
                src={project.image} 
                alt={project.title} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                <h3 className="text-white font-serif text-2xl font-medium">{project.title}</h3>
                <p className="text-white/80 text-sm">{project.category}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </Layout>
  );
}
