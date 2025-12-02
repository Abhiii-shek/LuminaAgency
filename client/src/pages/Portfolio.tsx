import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { ImageModal } from "@/components/ImageModal";
import { ScrollReveal } from "@/components/ScrollReveal";
import { HeroGeometric } from "@/components/ui/shape-landing-hero";
import { DynamicFrameLayout } from "@/components/ui/dynamic-frame-layout";
import { useState, useMemo } from "react";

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
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedTitle, setSelectedTitle] = useState<string>("");

  // Get 9 items for the grid
  const gridItems = useMemo(() => {
    const combined = [...allMockups, ...allSaveTheDate, ...allPosts];
    return getRandomItems(combined, 9);
  }, []);

  const frames = useMemo(() => {
    return gridItems.map((item, index) => {
      // Calculate positions for 3x3 grid
      // Row 0: y=0. Row 1: y=4. Row 2: y=8.
      // Col 0: x=0. Col 1: x=4. Col 2: x=8.
      const row = Math.floor(index / 3);
      const col = index % 3;
      
      return {
        id: index,
        src: item.image,
        type: "image" as const,
        defaultPos: { 
          x: col * 4, 
          y: row * 4, 
          w: 4, 
          h: 4 
        },
        mediaSize: 1,
        borderThickness: 0,
        borderSize: 100,
        isHovered: false
      };
    });
  }, [gridItems]);

  return (
    <Layout>
      {/* Hero Section */}
      <div className="relative -mx-4 md:-mx-6 mb-12">
        <HeroGeometric
          badge="Our Work"
          title1="Creative"
          title2="Portfolio"
        />
      </div>

      {/* Content Section - Dynamic Frame Layout */}
      <div className="container px-4 md:px-6 py-12">
        <div className="max-w-5xl mx-auto aspect-square">
          <DynamicFrameLayout 
            frames={frames} 
            showFrames={false}
            gapSize={8}
            hoverSize={6}
          />
        </div>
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
