import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Import actual portfolio images
import mockup1 from "@assets/Mockup 1.jpg";
import mockup2 from "@assets/Mockup 2.jpg";
import mockup3 from "@assets/Mockup 3.jpg";

import saveDate1 from "@assets/1 days to Go Shresth & Anjali.jpg";
import saveDate2 from "@assets/3days to Go Shresth & Anjali.jpg";
import saveDate3 from "@assets/Countdown wedding.jpg";

import post1 from "@assets/Wedosrize Thumbnail Instagram .jpg";
import post2 from "@assets/Wedsorize 123.jpg";
import post3 from "@assets/Wedsorize beach pockup.jpg";

// Placeholder images for video sections (since those zips were empty)
const placeholderVideo = "https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=1000&auto=format&fit=crop";

export default function Portfolio() {
  const [graphicTab, setGraphicTab] = useState("mockups");
  const [videoTab, setVideoTab] = useState("logo-reveal");

  // Graphic Design portfolio items
  const mockups = [
    { id: 1, title: "Mockup 1", image: mockup1 },
    { id: 2, title: "Mockup 2", image: mockup2 },
    { id: 3, title: "Mockup 3", image: mockup3 },
  ];

  const saveTheDate = [
    { id: 1, title: "1 Day to Go", image: saveDate1 },
    { id: 2, title: "3 Days to Go", image: saveDate2 },
    { id: 3, title: "Countdown Wedding", image: saveDate3 },
  ];

  const graphicPosts = [
    { id: 1, title: "Instagram Thumbnail", image: post1 },
    { id: 2, title: "Social Media Post", image: post2 },
    { id: 3, title: "Beach Campaign", image: post3 },
  ];

  // Video Editing portfolio items - using placeholders for now
  const logoReveals = [
    { id: 1, title: "Logo Reveal 1", image: placeholderVideo },
    { id: 2, title: "Logo Reveal 2", image: placeholderVideo },
    { id: 3, title: "Brand Animation", image: placeholderVideo },
  ];

  const videoPosts = [
    { id: 1, title: "Instagram Reel", image: placeholderVideo },
    { id: 2, title: "TikTok Content", image: placeholderVideo },
    { id: 3, title: "Viral Video", image: placeholderVideo },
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
              <div className="text-center text-muted-foreground mt-6 text-sm">
                <p>Upload your Logo Reveal video files to update this section</p>
              </div>
            </TabsContent>

            <TabsContent value="reels" className="mt-0">
              <PortfolioGrid items={videoPosts} />
              <div className="text-center text-muted-foreground mt-6 text-sm">
                <p>Upload your Reels/Post videos to update this section</p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
