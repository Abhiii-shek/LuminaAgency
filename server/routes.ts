import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPortfolioSchema, insertAssetSchema, insertWebsiteImageSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Portfolio API routes
  
  // Get all portfolio items
  app.get("/api/portfolio", async (req, res) => {
    try {
      const items = await storage.getPortfolioItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch portfolio items" });
    }
  });

  // Get portfolio items by category
  app.get("/api/portfolio/category/:category", async (req, res) => {
    try {
      const items = await storage.getPortfolioItemsByCategory(req.params.category);
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch portfolio items" });
    }
  });

  // Create portfolio item
  app.post("/api/portfolio", async (req, res) => {
    try {
      const validation = insertPortfolioSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid portfolio item data" });
      }

      const item = await storage.createPortfolioItem(validation.data);
      res.status(201).json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to create portfolio item" });
    }
  });

  // Update portfolio item
  app.patch("/api/portfolio/:id", async (req, res) => {
    try {
      const validation = insertPortfolioSchema.partial().safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid portfolio item data" });
      }

      const item = await storage.updatePortfolioItem(req.params.id, validation.data);
      if (!item) {
        return res.status(404).json({ error: "Portfolio item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to update portfolio item" });
    }
  });

  // Delete portfolio item
  app.delete("/api/portfolio/:id", async (req, res) => {
    try {
      await storage.deletePortfolioItem(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete portfolio item" });
    }
  });

  // Asset management routes
  app.get("/api/assets", async (req, res) => {
    try {
      const type = req.query.type as string;
      const allAssets = type ? await storage.getAssetsByType(type) : await storage.getAssets();
      res.json(allAssets);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch assets" });
    }
  });

  app.post("/api/assets", async (req, res) => {
    try {
      const validation = insertAssetSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid asset data" });
      }
      const asset = await storage.createAsset(validation.data);
      res.status(201).json(asset);
    } catch (error) {
      res.status(500).json({ error: "Failed to create asset" });
    }
  });

  app.patch("/api/assets/:id", async (req, res) => {
    try {
      const validation = insertAssetSchema.partial().safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid asset data" });
      }
      const asset = await storage.updateAsset(req.params.id, validation.data);
      if (!asset) {
        return res.status(404).json({ error: "Asset not found" });
      }
      res.json(asset);
    } catch (error) {
      res.status(500).json({ error: "Failed to update asset" });
    }
  });

  app.delete("/api/assets/:id", async (req, res) => {
    try {
      await storage.deleteAsset(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete asset" });
    }
  });

  // Website images routes
  app.get("/api/website-images", async (req, res) => {
    try {
      await storage.initializeWebsiteImages();
      const images = await storage.getWebsiteImages();
      res.json(images);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch website images" });
    }
  });

  app.patch("/api/website-images/:id", async (req, res) => {
    try {
      const { url } = req.body;
      if (!url) {
        return res.status(400).json({ error: "URL is required" });
      }
      const image = await storage.updateWebsiteImage(req.params.id, url);
      if (!image) {
        return res.status(404).json({ error: "Website image not found" });
      }
      res.json(image);
    } catch (error) {
      res.status(500).json({ error: "Failed to update website image" });
    }
  });

  app.post("/api/website-images/:id/reset", async (req, res) => {
    try {
      const image = await storage.resetWebsiteImage(req.params.id);
      if (!image) {
        return res.status(404).json({ error: "Website image not found" });
      }
      res.json(image);
    } catch (error) {
      res.status(500).json({ error: "Failed to reset website image" });
    }
  });

  return httpServer;
}
