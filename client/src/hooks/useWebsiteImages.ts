import { useState, useEffect } from "react";

interface WebsiteImage {
  id: string;
  name: string;
  location: string;
  section: string;
  defaultUrl: string;
  currentUrl: string;
}

const defaultImages: Record<string, string> = {
  "web-dev-service": "/attached_assets/generated_images/abstract_3d_glass_spheres_representing_web_development.png",
  "graphic-design-service": "/attached_assets/generated_images/abstract_floating_paper_shapes_for_graphic_design.png",
  "video-editing-service": "/attached_assets/generated_images/abstract_motion_lines_for_video_editing_service.png",
  "about-page": "/attached_assets/generated_images/bright_minimal_office_interior_for_about_us_page.png",
};

export function useWebsiteImages() {
  const [images, setImages] = useState<Record<string, string>>(defaultImages);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchImages() {
      try {
        const response = await fetch("/api/website-images");
        if (response.ok) {
          const data: WebsiteImage[] = await response.json();
          const imageMap: Record<string, string> = {};
          data.forEach((img) => {
            imageMap[img.id] = img.currentUrl;
          });
          setImages({ ...defaultImages, ...imageMap });
        }
      } catch (error) {
        console.error("Failed to fetch website images:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchImages();
  }, []);

  return { images, loading };
}
