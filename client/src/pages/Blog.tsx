import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, User } from "lucide-react";
import { useState } from "react";
import { SEO } from "@/components/SEO";

const blogPosts = [
  {
    id: 1,
    title: "10 Web Design Trends to Watch in 2025",
    excerpt: "Explore the latest design trends reshaping web development and how you can incorporate them into your digital strategy.",
    content: "Web design is constantly evolving. In 2025, we're seeing a shift towards minimalist interfaces, bold typography, and immersive animations. Learn how to leverage these trends to create websites that stand out.",
    author: "Lumina Team",
    date: "Dec 15, 2024",
    category: "Web Development",
    readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=1000&auto=format&fit=crop"
  },
  {
    id: 2,
    title: "The Art of Color Psychology in Branding",
    excerpt: "Discover how color choices impact consumer behavior and how to use them strategically in your brand identity.",
    content: "Colors aren't just aesthetics—they're psychology. Red evokes urgency, blue conveys trust, and green represents growth. Understanding color psychology can transform your brand's impact and customer perception.",
    author: "Design Experts",
    date: "Dec 10, 2024",
    category: "Graphic Design",
    readTime: "4 min read",
    image: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=1000&auto=format&fit=crop"
  },
  {
    id: 3,
    title: "Mastering Video Editing for Social Media",
    excerpt: "Pro tips for creating viral-worthy videos optimized for TikTok, Instagram Reels, and YouTube Shorts.",
    content: "Social media videos need to capture attention in the first 3 seconds. Learn transition techniques, pacing strategies, and editing tricks that make videos stand out in crowded feeds.",
    author: "Video Team",
    date: "Dec 5, 2024",
    category: "Video Editing",
    readTime: "6 min read",
    image: "https://images.unsplash.com/photo-1633356122544-f134324ef6db?q=80&w=1000&auto=format&fit=crop"
  },
  {
    id: 4,
    title: "Mobile-First Design: Why It Matters",
    excerpt: "Learn why designing for mobile first improves UX, SEO rankings, and conversion rates.",
    content: "Over 60% of web traffic comes from mobile devices. Mobile-first design ensures your website is fast, responsive, and user-friendly on all devices. It's no longer optional—it's essential.",
    author: "Lumina Team",
    date: "Nov 28, 2024",
    category: "Web Development",
    readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1611532736579-6b16e2b50449?q=80&w=1000&auto=format&fit=crop"
  },
  {
    id: 5,
    title: "Logo Design Mistakes to Avoid",
    excerpt: "Common pitfalls in logo design and how to create a timeless brand mark that stands the test of time.",
    content: "A great logo should be simple, memorable, and scalable. Avoid trends, overcomplication, and poor font choices. Learn what makes logos legendary and how to avoid rookie mistakes.",
    author: "Design Experts",
    date: "Nov 20, 2024",
    category: "Graphic Design",
    readTime: "4 min read",
    image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=1000&auto=format&fit=crop"
  },
  {
    id: 6,
    title: "Audio in Video: The Secret Weapon",
    excerpt: "How sound design and music selection can elevate your video content from good to unforgettable.",
    content: "Most creators focus on visuals, but audio is equally crucial. The right background music, sound effects, and voice-over can make the difference between a forgettable video and one that goes viral.",
    author: "Video Team",
    date: "Nov 15, 2024",
    category: "Video Editing",
    readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=1000&auto=format&fit=crop"
  }
];

const categories = ["All", "Web Development", "Graphic Design", "Video Editing"];

export default function Blog() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredPosts = selectedCategory === "All"
    ? blogPosts
    : blogPosts.filter(post => post.category === selectedCategory);

  return (
    <Layout>
      <SEO title="Blog" />
      {/* Hero Section */}
      <div className="relative py-24 border-b border-white/[0.08]">
        <div className="absolute inset-0 bg-[#030303]" />
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-rose-500/[0.05] blur-3xl" />
        <div className="container px-4 md:px-6 text-center relative z-10">
          <ScrollReveal variant="fadeUp">
            <h1 className="font-serif text-6xl font-medium mb-4 text-white">
              Insights & Ideas
            </h1>
            <p className="text-lg text-white/60 max-w-2xl mx-auto">
              Stay updated with the latest trends in web development, graphic design, and video editing.
            </p>
          </ScrollReveal>
        </div>
      </div>

      {/* Category Filter */}
      <div className="container px-4 md:px-6 py-12">
        <ScrollReveal variant="fadeIn">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <motion.button
                key={category}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-2.5 rounded-full font-medium transition-all border ${
                  selectedCategory === category
                    ? "bg-white text-black border-white shadow-[0_0_20px_-5px_rgba(255,255,255,0.3)]"
                    : "bg-transparent text-white/60 border-white/[0.1] hover:border-white/30 hover:text-white"
                }`}
              >
                {category}
              </motion.button>
            ))}
          </div>
        </ScrollReveal>
      </div>

      {/* Blog Posts Grid */}
      <div className="container px-4 md:px-6 py-12 pb-24">
        <motion.div 
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {filteredPosts.map((post, idx) => (
            <ScrollReveal
              key={post.id}
              variant="fadeUp"
              delay={idx * 0.1}
              className="group"
            >
              <Card className="overflow-hidden border-white/[0.08] shadow-lg shadow-black/20 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 h-full flex flex-col bg-white/[0.03] backdrop-blur-sm">
                {/* Image */}
                <div className="h-56 overflow-hidden relative">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#030303] to-transparent opacity-60" />
                </div>

                <CardContent className="flex-1 pt-6 flex flex-col">
                  {/* Category Badge */}
                  <span className="inline-block w-fit mb-3 px-3 py-1 rounded-full bg-white/[0.05] text-rose-300 border border-white/[0.1] text-xs font-semibold uppercase tracking-wide">
                    {post.category}
                  </span>

                  {/* Title */}
                  <h3 className="font-serif text-xl font-medium mb-2 line-clamp-2 text-white group-hover:text-rose-300 transition-colors">
                    {post.title}
                  </h3>

                  {/* Excerpt */}
                  <p className="text-white/60 text-sm mb-4 line-clamp-2 flex-1">
                    {post.excerpt}
                  </p>

                  {/* Meta */}
                  <div className="flex items-center justify-between text-xs text-white/40 mb-4 pb-4 border-t border-white/[0.08] pt-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        {post.date}
                      </div>
                      <div>{post.readTime}</div>
                    </div>
                  </div>

                  {/* Read More Button */}
                  <motion.button
                    whileHover={{ x: 5 }}
                    className="flex items-center gap-2 text-white font-semibold text-sm hover:text-rose-300 hover:gap-3 transition-all"
                  >
                    Read More <ArrowRight size={16} />
                  </motion.button>
                </CardContent>
              </Card>
            </ScrollReveal>
          ))}
        </motion.div>
      </div>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-[#110a29]/20 via-transparent to-[#1a1040]/20 border-t border-white/[0.08]">
        <div className="container px-4 md:px-6">
          <ScrollReveal variant="scale" className="text-center max-w-2xl mx-auto">
            <h2 className="font-serif text-4xl font-medium mb-4 text-white">Ready to Start Your Project?</h2>
            <p className="text-white/60 mb-8">
              Let's discuss your next big idea and how we can bring it to life.
            </p>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button size="lg" className="rounded-full px-10 h-12 bg-[#110a29] hover:bg-[#1a1040] border-2 border-[#110a29] hover:border-[#3d2a6d] shadow-lg shadow-[#110a29]/30 hover:shadow-[#110a29]/50 text-white transition-all duration-300">
                Get Started Today <ArrowRight className="ml-2" size={18} />
              </Button>
            </motion.div>
          </ScrollReveal>
        </div>
      </section>
    </Layout>
  );
}
