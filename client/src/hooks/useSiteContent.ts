import { useState, useEffect } from "react";

interface SiteContent {
  id: string;
  section: string;
  key: string;
  value: string;
  type: string;
}

export function useSiteContent() {
  const [content, setContent] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContent();
  }, []);

  const loadContent = async () => {
    try {
      const response = await fetch("/api/site-content");
      if (response.ok) {
        const data: SiteContent[] = await response.json();
        const contentMap: Record<string, string> = {};
        data.forEach(item => {
          contentMap[item.id] = item.value;
        });
        setContent(contentMap);
      }
    } catch (error) {
      console.error("Failed to load site content:", error);
    } finally {
      setLoading(false);
    }
  };

  const get = (id: string, fallback: string = ""): string => {
    return content[id] || fallback;
  };

  return { content, get, loading, refresh: loadContent };
}
