import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPortfolioSchema, insertAssetSchema, insertWebsiteImageSchema, insertSiteContentSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), "attached_assets", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Simple admin authentication middleware
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin";

const adminAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || authHeader !== `Bearer ${ADMIN_PASSWORD}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
};

// Configure multer for file uploads
const storage_multer = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix + ext);
  }
});

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp", "video/mp4", "video/webm"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only images (JPEG, PNG, GIF, WebP) and videos (MP4, WebM) are allowed."));
  }
};

const upload = multer({
  storage: storage_multer,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Admin login verification
  app.post("/api/admin/login", (req, res) => {
    const { password } = req.body;
    if (password === ADMIN_PASSWORD) {
      res.json({ success: true, token: ADMIN_PASSWORD });
    } else {
      res.status(401).json({ error: "Invalid password" });
    }
  });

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

  // Create portfolio item (protected)
  app.post("/api/portfolio", adminAuth, async (req, res) => {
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

  // Update portfolio item (protected)
  app.patch("/api/portfolio/:id", adminAuth, async (req, res) => {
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

  // Delete portfolio item (protected)
  app.delete("/api/portfolio/:id", adminAuth, async (req, res) => {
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

  app.post("/api/assets", adminAuth, async (req, res) => {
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

  app.patch("/api/assets/:id", adminAuth, async (req, res) => {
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

  app.delete("/api/assets/:id", adminAuth, async (req, res) => {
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

  app.patch("/api/website-images/:id", adminAuth, async (req, res) => {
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

  app.post("/api/website-images/:id/reset", adminAuth, async (req, res) => {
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

  // Site content routes
  app.get("/api/site-content", async (req, res) => {
    try {
      await storage.initializeSiteContent();
      const content = await storage.getSiteContent();
      res.json(content);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch site content" });
    }
  });

  app.get("/api/site-content/section/:section", async (req, res) => {
    try {
      const content = await storage.getSiteContentBySection(req.params.section);
      res.json(content);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch site content" });
    }
  });

  app.patch("/api/site-content/:id", adminAuth, async (req, res) => {
    try {
      const { value } = req.body;
      if (value === undefined) {
        return res.status(400).json({ error: "Value is required" });
      }
      const content = await storage.updateSiteContent(req.params.id, value);
      if (!content) {
        return res.status(404).json({ error: "Content not found" });
      }
      res.json(content);
    } catch (error) {
      res.status(500).json({ error: "Failed to update site content" });
    }
  });

  // File upload endpoint for portfolio images (protected)
  app.post("/api/upload", adminAuth, upload.single("file"), (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }
      
      // Return the URL path for the uploaded file
      const fileUrl = `/attached_assets/uploads/${req.file.filename}`;
      res.json({ 
        url: fileUrl,
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to upload file" });
    }
  });

  // Error handling for multer
  app.use((err: any, req: any, res: any, next: any) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ error: "File is too large. Maximum size is 50MB." });
      }
      return res.status(400).json({ error: err.message });
    } else if (err) {
      return res.status(400).json({ error: err.message });
    }
    next();
  });

  return httpServer;
}
