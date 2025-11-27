import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Portfolio() {
  const [graphicTab, setGraphicTab] = useState("mockups");
  const [videoTab, setVideoTab] = useState("logo-reveal");

  // Graphic Design portfolio items
  const mockups = [
    { id: 1, title: "Mobile App Mockup", image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=1000&auto=format&fit=crop" },
    { id: 2, title: "Website Wireframe", image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=1000&auto=format&fit=crop" },
    { id: 3, title: "Product Design", image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=1000&auto=format&fit=crop" },
  ];

  const saveTheDate = [
    { id: 1, title: "Wedding Save the Date", image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=1000&auto=format&fit=crop" },
    { id: 2, title: "Event Announcement", image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=1000&auto=format&fit=crop" },
    { id: 3, title: "Launch Announcement", image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=1000&auto=format&fit=crop" },
  ];

  const graphicPosts = [
    { id: 1, title: "Instagram Post Design", image: "https://images.unsplash.com/photo-1559697835-cd4628902d4a?q=80&w=1000&auto=format&fit=crop" },
    { id: 2, title: "Social Media Graphics", image: "https://images.unsplash.com/photo-1559697835-cd4628902d4a?q=80&w=1000&auto=format&fit=crop" },
    { id: 3, title: "Digital Campaign", image: "https://images.unsplash.com/photo-1559697835-cd4628902d4a?q=80&w=1000&auto=format&fit=crop" },
  ];

  // Video Editing portfolio items
  const logoReveals = [
    { id: 1, title: "Brand Logo Reveal", image: "https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=1000&auto=format&fit=crop" },
    { id: 2, title: "Studio Logo Animation", image: "https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=1000&auto=format&fit=crop" },
    { id: 3, title: "Corporate Intro", image: "https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=1000&auto=format&fit=crop" },
  ];

  const videoPosts = [
    { id: 1, title: "Instagram Reel 1", image: "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?q=80&w=1000&auto=format&fit=crop" },
    { id: 2, title: "TikTok Content", image: "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?q=80&w=1000&auto=format&fit=crop" },
    { id: 3, title: "Viral Video", image: "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?q=80&w=1000&auto=format&fit=crop" },
  ];

  const PortfolioGrid = ({ items }: { items: Array<{ id: number; title: string; image: string }> }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((item) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="group relative rounded-2xl overflow-hidden h-64 bg-muted"
        >
          <img 
            src={item.image} 
            alt={item.title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
            <h3 className="text-white font-serif text-xl font-medium">{item.title}</h3>
          </div>
        </motion.div>
      ))}
    </div>
  );

  return (
    <Layout>
      <div className="bg-secondary/30 py-20">
        <div className="container px-4 md:px-6 text-center">
          <h1 className="font-serif text-5xl font-medium mb-4">Our Portfolio</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Explore our latest graphic design and video editing work.
          </p>
        </div>
      </div>

      <div className="container px-4 md:px-6 py-20">
        {/* Graphic Design Section */}
        <div className="mb-20">
          <h2 className="font-serif text-4xl font-medium mb-8">Graphic Design</h2>
          
          <Tabs value={graphicTab} onValueChange={setGraphicTab} className="w-full">
            <TabsList className="grid w-full md:w-1/3 grid-cols-3 mb-12 bg-secondary/20">
              <TabsTrigger value="mockups" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg">
                Mockups
              </TabsTrigger>
              <TabsTrigger value="save-the-date" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg">
                Save the Date
              </TabsTrigger>
              <TabsTrigger value="posts" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg">
                Posts
              </TabsTrigger>
            </TabsList>

            <TabsContent value="mockups" className="mt-0">
              <PortfolioGrid items={mockups} />
            </TabsContent>

            <TabsContent value="save-the-date" className="mt-0">
              <PortfolioGrid items={saveTheDate} />
            </TabsContent>

            <TabsContent value="posts" className="mt-0">
              <PortfolioGrid items={graphicPosts} />
            </TabsContent>
          </Tabs>
        </div>

        {/* Video Editing Section */}
        <div>
          <h2 className="font-serif text-4xl font-medium mb-8">Video Editing</h2>
          
          <Tabs value={videoTab} onValueChange={setVideoTab} className="w-full">
            <TabsList className="grid w-full md:w-1/3 grid-cols-2 mb-12 bg-secondary/20">
              <TabsTrigger value="logo-reveal" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg">
                Logo Reveal
              </TabsTrigger>
              <TabsTrigger value="reels" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg">
                Reels
              </TabsTrigger>
            </TabsList>

            <TabsContent value="logo-reveal" className="mt-0">
              <PortfolioGrid items={logoReveals} />
            </TabsContent>

            <TabsContent value="reels" className="mt-0">
              <PortfolioGrid items={videoPosts} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
