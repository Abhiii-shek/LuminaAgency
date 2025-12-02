import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { ImageModal } from "@/components/ImageModal";
import { ScrollReveal } from "@/components/ScrollReveal";
import { useState, useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Import all available images
import mockup1 from "@assets/Mockup_1.jpg";
import mockup2 from "@assets/Mockup_2.jpg";
import mockup3 from "@assets/Mockup_3.jpg";
import mockupAshis1 from "@assets/ashis_arzoo_mockup_2.jpg";
import mockupAshis2 from "@assets/ashis_arzoo_mockup_.png";
import post from "@assets/post.jpg";
import thumbnailIG from "@assets/Wedosrize_Thumbnail_Instagram_.jpg";
import wedsorize123 from "@assets/Wedsorize_123.jpg";
import wedsorizeBeach from "@assets/Wedsorize_beach_pockup.jpg";

import saveDate1 from "@assets/1_days_to_Go_Shresth_&_Anjali.jpg";
import saveDate2 from "@assets/2_days_to_Go_Shresth_&_Anjali.jpg";
import saveDate3 from "@assets/3_days_to_go_A_&_A_2.jpg";
import saveDate4 from "@assets/3days_to_Go_Shresth_&_Anjali_2.jpg";
import saveDate5 from "@assets/3days_to_Go_Shresth_&_Anjali_3.jpg";
import saveDate6 from "@assets/3days_to_Go_Shresth_&_Anjali.jpg";
import saveDate7 from "@assets/3_day_to_go.jpg";
import saveDate8 from "@assets/8_days_to_go.jpg";
import saveDate9 from "@assets/Countdown_wedding_1_day_.jpg";
import saveDate10 from "@assets/Countdown_wedding_2.jpg";
import saveDate11 from "@assets/Countdown_wedding_3_days_1.jpg";
import saveDate12 from "@assets/Countdown_wedding_3_days_.jpg";
import saveDate13 from "@assets/Countdown_wedding.jpg";
import saveDate14 from "@assets/Rajat_deva_5_days_to_go_2.jpg";
import saveDate15 from "@assets/shresth_&_Anjali_1_day_to_go.jpg";
import saveDate16 from "@assets/shresth_&_Anjali_2_day_to_go.jpg";
import saveDate17 from "@assets/shresth_&_Anjali_3_days_to_go.jpg";
import saveDate18 from "@assets/Wedding_countdown_.jpg";
import saveDate19 from "@assets/WhatsApp_Image_2023-12-15_at_10.57.30_AM_(1).jpg";
import saveDate20 from "@assets/Yash_and_Sanjana_1_day_to_go.jpg";

const allMockups = [
  { title: "Mockup 1", image: mockup1 },
  { title: "Mockup 2", image: mockup2 },
  { title: "Mockup 3", image: mockup3 },
  { title: "Ashis Arzoo Mockup 2", image: mockupAshis1 },
  { title: "Ashis Arzoo Mockup", image: mockupAshis2 },
  { title: "Instagram Post", image: post },
];

const allSaveTheDate = [
  { title: "1 Day to Go - Shresth & Anjali", image: saveDate1 },
  { title: "2 Days to Go - Shresth & Anjali", image: saveDate2 },
  { title: "3 Days to Go - A & A", image: saveDate3 },
  { title: "3 Days to Go - Shresth & Anjali 2", image: saveDate4 },
  { title: "3 Days to Go - Shresth & Anjali 3", image: saveDate5 },
  { title: "3 Days to Go - Shresth & Anjali", image: saveDate6 },
  { title: "3 Day to Go", image: saveDate7 },
  { title: "8 Days to Go", image: saveDate8 },
  { title: "Countdown Wedding - 1 Day", image: saveDate9 },
  { title: "Countdown Wedding 2", image: saveDate10 },
  { title: "Countdown Wedding - 3 Days", image: saveDate11 },
  { title: "Countdown Wedding - 3 Days", image: saveDate12 },
  { title: "Countdown Wedding", image: saveDate13 },
  { title: "Rajat Deva - 5 Days to Go", image: saveDate14 },
  { title: "Shresth & Anjali - 1 Day", image: saveDate15 },
  { title: "Shresth & Anjali - 2 Days", image: saveDate16 },
  { title: "Shresth & Anjali - 3 Days", image: saveDate17 },
  { title: "Wedding Countdown", image: saveDate18 },
  { title: "Wedding Countdown 2", image: saveDate19 },
  { title: "Yash and Sanjana - 1 Day", image: saveDate20 },
];

const allPosts = [
  { title: "Instagram Thumbnail", image: thumbnailIG },
  { title: "Wedsorize 123", image: wedsorize123 },
  { title: "Beach Campaign", image: wedsorizeBeach },
];

// Utility to get random items
function getRandomItems<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, arr.length));
}

export default function Portfolio() {
  const [graphicTab, setGraphicTab] = useState("mockups");
  const [videoTab, setVideoTab] = useState("logo-reveal");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedTitle, setSelectedTitle] = useState<string>("");

  // Get random images on mount (memoized to keep same selection on rerender)
  const randomMockups = useMemo(() => getRandomItems(allMockups, 4), []);
  const randomSaveTheDate = useMemo(() => getRandomItems(allSaveTheDate, 4), []);
  const randomPosts = useMemo(() => getRandomItems(allPosts, 3), []);

  // Filter function
  const shouldShowService = (service: string) => {
    return serviceFilter === "all" || serviceFilter === service;
  };

  const videoPlaceholders = [
    { title: "Logo Reveal Animation 1", image: "https://images.unsplash.com/photo-1598679847173-9a6bb83b94ae?q=80&w=1000&auto=format&fit=crop" },
    { title: "Logo Reveal Animation 2", image: "https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=1000&auto=format&fit=crop" },
    { title: "Brand Animation", image: "https://images.unsplash.com/photo-1604356209793-fca674dca977?q=80&w=1000&auto=format&fit=crop" },
  ];

  const videoPosts = [
    { title: "Instagram Reel", image: "https://images.unsplash.com/photo-1633356122544-f134324ef6db?q=80&w=1000&auto=format&fit=crop" },
    { title: "TikTok Content", image: "https://images.unsplash.com/photo-1611339555312-e607c90352fd?q=80&w=1000&auto=format&fit=crop" },
    { title: "Viral Video", image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?q=80&w=1000&auto=format&fit=crop" },
  ];

  const PortfolioGrid = ({ items }: { items: Array<{ title: string; image: string }> }) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((item, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1, duration: 0.4 }}
          onClick={() => {
            setSelectedImage(item.image);
            setSelectedTitle(item.title);
          }}
          className="group relative rounded-3xl overflow-hidden h-72 bg-white/[0.03] border border-white/[0.08] cursor-pointer transform"
        >
          {/* Image */}
          <img 
            src={item.image} 
            alt={item.title} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-90"
          />
          
          {/* Overlay */}
          <motion.div 
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col justify-end p-6"
          >
            <h3 className="text-white font-serif text-lg font-medium line-clamp-2">{item.title}</h3>
            <p className="text-rose-300 text-sm mt-2">Click to preview</p>
          </motion.div>

          {/* Shine effect on hover */}
          <motion.div
            initial={{ opacity: 0, x: "-100%" }}
            whileHover={{ opacity: 1, x: "100%" }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
          />
        </motion.div>
      ))}
    </div>
  );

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
          
          <Tabs value={graphicTab} onValueChange={setGraphicTab} className="w-full">
            <TabsList className="grid w-full md:w-fit grid-cols-3 mb-12 bg-white/[0.05] p-1 rounded-2xl border border-white/[0.08]">
              <TabsTrigger value="mockups" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-black transition-all">
                Mockups
              </TabsTrigger>
              <TabsTrigger value="save-the-date" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-black transition-all">
                Wedding
              </TabsTrigger>
              <TabsTrigger value="posts" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-black transition-all">
                Social Media
              </TabsTrigger>
            </TabsList>

            <TabsContent value="mockups" className="mt-0">
              <PortfolioGrid items={randomMockups} />
            </TabsContent>

            <TabsContent value="save-the-date" className="mt-0">
              <PortfolioGrid items={randomSaveTheDate} />
            </TabsContent>

            <TabsContent value="posts" className="mt-0">
              <PortfolioGrid items={randomPosts} />
            </TabsContent>
          </Tabs>
        </motion.div>
        )}

        {/* Video Editing Section */}
        {shouldShowService("video") && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          <div className="mb-12">
            <h2 className="font-serif text-5xl font-medium mb-2 text-white">Video Editing</h2>
            <div className="w-20 h-1 bg-gradient-to-r from-indigo-500 to-rose-500 rounded-full" />
          </div>
          
          <Tabs value={videoTab} onValueChange={setVideoTab} className="w-full">
            <TabsList className="grid w-full md:w-fit grid-cols-2 mb-12 bg-white/[0.05] p-1 rounded-2xl border border-white/[0.08]">
              <TabsTrigger value="logo-reveal" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-black transition-all">
                Logo Reveal
              </TabsTrigger>
              <TabsTrigger value="reels" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-black transition-all">
                Reels & Posts
              </TabsTrigger>
            </TabsList>

            <TabsContent value="logo-reveal" className="mt-0">
              <PortfolioGrid items={videoPlaceholders} />
            </TabsContent>

            <TabsContent value="reels" className="mt-0">
              <PortfolioGrid items={videoPosts} />
            </TabsContent>
          </Tabs>
        </motion.div>
        )}
      </div>

      {/* Image Preview Modal */}
      <ImageModal
        isOpen={selectedImage !== null}
        image={selectedImage || ""}
        title={selectedTitle}
        onClose={() => setSelectedImage(null)}
      />
    </Layout>
  );
}
