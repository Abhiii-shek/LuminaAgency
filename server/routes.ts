import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import crypto from "crypto";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { storage } from "./storage";
import { insertPortfolioSchema, insertPortfolioCategorySchema, insertServiceSchema, insertTestimonialSchema, insertClientLogoSchema, insertContactMessageSchema, insertFeaturedVideoSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";
import { ObjectStorageService, ObjectNotFoundError, isCloudStorageConfigured } from "./objectStorage";
import { wsManager } from "./websocket";

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: "Too many login attempts. Please try again in 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { error: "Too many messages. Please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 50,
  message: { error: "Too many uploads. Please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

// Helper to delete uploaded files (local or cloud)
async function deleteUploadedFile(fileUrl: string | null | undefined): Promise<void> {
  if (!fileUrl) return;
  
  // Check if it's a local upload (starts with /attached_assets/uploads/)
  if (fileUrl.startsWith("/attached_assets/uploads/")) {
    // Strip leading slash before joining with cwd
    const relativePath = fileUrl.replace(/^\//, "");
    const filePath = path.join(process.cwd(), relativePath);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
        console.log(`Deleted local file: ${filePath}`);
      } catch (err) {
        console.error(`Failed to delete local file: ${filePath}`, err);
      }
    }
  } else if (fileUrl.startsWith("/objects/") && isCloudStorageConfigured()) {
    try {
      const objectStorage = new ObjectStorageService();
      await objectStorage.deleteObject(fileUrl);
      console.log(`Deleted cloud file: ${fileUrl}`);
    } catch (err) {
      console.log(`Could not delete from cloud: ${fileUrl}`, err);
    }
  }
}

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), "attached_assets", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const isProduction = process.env.NODE_ENV === "production";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD && isProduction) {
  throw new Error("ADMIN_PASSWORD environment variable is required in production");
}
if (!ADMIN_PASSWORD) {
  console.warn("WARNING: ADMIN_PASSWORD not set. Using insecure default. Set ADMIN_PASSWORD in production!");
}
const ADMIN_PASSWORD_HASH = bcrypt.hashSync(ADMIN_PASSWORD || "admin", 10);

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET && isProduction) {
  throw new Error("JWT_SECRET environment variable is required in production");
}
if (!JWT_SECRET) {
  console.warn("WARNING: JWT_SECRET not set. Tokens will be invalidated on restart. Set JWT_SECRET in production!");
}
const JWT_SECRET_ACTUAL = JWT_SECRET || crypto.randomBytes(64).toString("hex");
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "24h";

interface JWTPayload {
  role: string;
  iat?: number;
  exp?: number;
}

const generateToken = (): string => {
  return jwt.sign(
    { role: "admin", iss: "lumina-agency", aud: "lumina-admin" }, 
    JWT_SECRET_ACTUAL, 
    { expiresIn: JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
  );
};

const verifyToken = (token: string): JWTPayload | null => {
  try {
    return jwt.verify(token, JWT_SECRET_ACTUAL, {
      issuer: "lumina-agency",
      audience: "lumina-admin",
    }) as JWTPayload;
  } catch {
    return null;
  }
};

const adminAuth = (req: Request, res: Response, next: NextFunction) => {
  if (req.session?.user?.role === "admin") {
    return next();
  }
  
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    const decoded = verifyToken(token);
    
    if (decoded && decoded.role === "admin") {
      return next();
    }
  }
  
  return res.status(401).json({ error: "Unauthorized" });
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
  app.post("/api/admin/login", authLimiter, (req, res) => {
    const { password } = req.body;
    
    if (!password || typeof password !== "string") {
      return res.status(400).json({ error: "Password is required" });
    }
    
    if (bcrypt.compareSync(password, ADMIN_PASSWORD_HASH)) {
      req.session.regenerate((err) => {
        if (err) {
          return res.status(500).json({ error: "Session error" });
        }
        req.session.user = { role: "admin", loginAt: Date.now() };
        req.session.save((saveErr) => {
          if (saveErr) {
            return res.status(500).json({ error: "Session save error" });
          }
          const token = generateToken();
          res.json({ success: true, token });
        });
      });
    } else {
      res.status(401).json({ error: "Invalid password" });
    }
  });
  
  app.post("/api/admin/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.clearCookie("lumina.sid");
      res.json({ success: true });
    });
  });
  
  app.post("/api/admin/verify", (req, res) => {
    if (req.session?.user?.role === "admin") {
      return res.json({ valid: true });
    }
    
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token);
      
      if (decoded && decoded.role === "admin") {
        req.session.user = { role: "admin", loginAt: Date.now() };
        return res.json({ valid: true });
      }
    }
    
    res.status(401).json({ valid: false });
  });
  
  app.get("/api/session", (req, res) => {
    if (!req.session.visitorId) {
      req.session.visitorId = crypto.randomUUID();
      req.session.createdAt = Date.now();
    }
    res.json({
      visitorId: req.session.visitorId,
      isAdmin: req.session.user?.role === "admin",
      createdAt: req.session.createdAt,
    });
  });

  // Storage configuration status
  app.get("/api/storage/status", adminAuth, (req, res) => {
    res.json({
      cloudStorage: isCloudStorageConfigured(),
      localFallback: true,
      message: isCloudStorageConfigured() 
        ? "Cloud storage is configured. Files will sync across devices."
        : "Using local storage. To enable cross-device sync, configure Object Storage in Replit."
    });
  });

  // Object Storage Routes (for cloud file uploads)
  app.post("/api/objects/upload", adminAuth, async (req, res) => {
    if (!isCloudStorageConfigured()) {
      return res.status(400).json({ 
        error: "Cloud storage not configured",
        useLocal: true,
        message: "Please use /api/upload for local file uploads, or configure Object Storage for cloud sync."
      });
    }
    try {
      const { fileExtension } = req.body;
      const objectStorageService = new ObjectStorageService();
      const { uploadURL, objectPath } = await objectStorageService.getObjectEntityUploadURL(fileExtension);
      res.json({ uploadURL, objectPath });
    } catch (error: any) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: error.message || "Failed to get upload URL" });
    }
  });

  // Serve uploaded objects from cloud storage
  app.get("/objects/:objectPath(*)", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ error: "File not found" });
      }
      console.error("Error serving object:", error);
      res.status(500).json({ error: "Failed to serve file" });
    }
  });

  // Finalize upload and set public access
  app.put("/api/objects/finalize", adminAuth, async (req, res) => {
    const { uploadURL } = req.body;
    if (!uploadURL) {
      return res.status(400).json({ error: "uploadURL is required" });
    }
    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        uploadURL,
        { owner: "admin", visibility: "public" }
      );
      res.json({ objectPath });
    } catch (error: any) {
      console.error("Error finalizing upload:", error);
      res.status(500).json({ error: error.message || "Failed to finalize upload" });
    }
  });

  // Portfolio Categories API routes
  app.get("/api/portfolio-categories", async (req, res) => {
    try {
      const categories = await storage.getPortfolioCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch portfolio categories" });
    }
  });

  // Get only main categories (parentId is null)
  app.get("/api/portfolio-categories/main", async (req, res) => {
    try {
      const categories = await storage.getMainCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch main categories" });
    }
  });

  // Get sub-categories for a parent category
  app.get("/api/portfolio-categories/:parentId/subcategories", async (req, res) => {
    try {
      const subCategories = await storage.getSubCategories(req.params.parentId);
      res.json(subCategories);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sub-categories" });
    }
  });

  app.post("/api/portfolio-categories", adminAuth, async (req, res) => {
    try {
      const validation = insertPortfolioCategorySchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid category data" });
      }
      const category = await storage.createPortfolioCategory(validation.data);
      wsManager.broadcastDataUpdate("categories", "create", category);
      res.status(201).json(category);
    } catch (error) {
      res.status(500).json({ error: "Failed to create portfolio category" });
    }
  });

  app.patch("/api/portfolio-categories/:id", adminAuth, async (req, res) => {
    try {
      const validation = insertPortfolioCategorySchema.partial().safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid category data" });
      }
      const category = await storage.updatePortfolioCategory(req.params.id, validation.data);
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }
      wsManager.broadcastDataUpdate("categories", "update", category);
      res.json(category);
    } catch (error) {
      res.status(500).json({ error: "Failed to update portfolio category" });
    }
  });

  app.delete("/api/portfolio-categories/:id", adminAuth, async (req, res) => {
    try {
      await storage.deletePortfolioCategory(req.params.id);
      wsManager.broadcastDataUpdate("categories", "delete", { id: req.params.id });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete portfolio category" });
    }
  });

  // Portfolio Items API routes
  app.get("/api/portfolio", async (req, res) => {
    try {
      const items = await storage.getPortfolioItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch portfolio items" });
    }
  });

  app.get("/api/portfolio/category/:category", async (req, res) => {
    try {
      const items = await storage.getPortfolioItemsByCategory(req.params.category);
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch portfolio items" });
    }
  });

  app.get("/api/portfolio/subcategory/:subCategoryId", async (req, res) => {
    try {
      const items = await storage.getPortfolioItemsBySubCategory(req.params.subCategoryId);
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch portfolio items by sub-category" });
    }
  });

  app.post("/api/portfolio", adminAuth, async (req, res) => {
    try {
      const validation = insertPortfolioSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid portfolio item data" });
      }
      const item = await storage.createPortfolioItem(validation.data);
      wsManager.broadcastDataUpdate("portfolio", "create", item);
      res.status(201).json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to create portfolio item" });
    }
  });

  app.patch("/api/portfolio/:id", adminAuth, async (req, res) => {
    try {
      const validation = insertPortfolioSchema.partial().safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid portfolio item data" });
      }
      
      // If image is being updated, delete the old file
      if (validation.data.image) {
        const items = await storage.getPortfolioItems();
        const oldItem = items.find(i => i.id === req.params.id);
        if (oldItem && oldItem.image && oldItem.image !== validation.data.image) {
          await deleteUploadedFile(oldItem.image);
        }
      }
      
      const item = await storage.updatePortfolioItem(req.params.id, validation.data);
      if (!item) {
        return res.status(404).json({ error: "Portfolio item not found" });
      }
      wsManager.broadcastDataUpdate("portfolio", "update", item);
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to update portfolio item" });
    }
  });

  app.delete("/api/portfolio/:id", adminAuth, async (req, res) => {
    try {
      // Get item first to find the file URL
      const items = await storage.getPortfolioItems();
      const item = items.find(i => i.id === req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Portfolio item not found" });
      }
      await deleteUploadedFile(item.image);
      await storage.deletePortfolioItem(req.params.id);
      wsManager.broadcastDataUpdate("portfolio", "delete", { id: req.params.id });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete portfolio item" });
    }
  });

  app.post("/api/portfolio/reorder", adminAuth, async (req, res) => {
    try {
      const { items } = req.body;
      if (!Array.isArray(items)) {
        return res.status(400).json({ error: "Invalid reorder data" });
      }
      await storage.reorderPortfolioItems(items);
      wsManager.broadcastDataUpdate("portfolio", "reorder", items);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to reorder portfolio items" });
    }
  });

  // Featured Portfolio API routes
  app.get("/api/portfolio/featured", async (req, res) => {
    try {
      const items = await storage.getFeaturedPortfolioItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch featured portfolio items" });
    }
  });

  app.put("/api/admin/portfolio/featured", adminAuth, async (req, res) => {
    try {
      const { items } = req.body;
      console.log("[Featured API] Received items:", JSON.stringify(items));
      
      if (!Array.isArray(items) || items.length > 4) {
        console.log("[Featured API] Validation failed - items:", items);
        return res.status(400).json({ error: "Invalid featured items data (max 4 items)" });
      }
      
      const validatedItems = items.map((item: { portfolioItemId: string; sortOrder: number }, index: number) => ({
        portfolioItemId: item.portfolioItemId,
        sortOrder: item.sortOrder ?? index,
      }));
      console.log("[Featured API] Validated items:", JSON.stringify(validatedItems));
      
      await storage.setFeaturedPortfolioItems(validatedItems);
      console.log("[Featured API] Items saved successfully");
      
      const updated = await storage.getFeaturedPortfolioItems();
      wsManager.broadcastDataUpdate("featured_portfolio", "update", updated);
      res.json(updated);
    } catch (error) {
      console.error("[Featured API] Error:", error);
      res.status(500).json({ error: "Failed to update featured portfolio items" });
    }
  });

  // Services API routes
  app.get("/api/services", async (req, res) => {
    try {
      const allServices = await storage.getServices();
      res.json(allServices);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch services" });
    }
  });

  app.post("/api/services", adminAuth, async (req, res) => {
    try {
      const validation = insertServiceSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid service data" });
      }
      const service = await storage.createService(validation.data);
      wsManager.broadcastDataUpdate("services", "create", service);
      res.status(201).json(service);
    } catch (error) {
      res.status(500).json({ error: "Failed to create service" });
    }
  });

  app.patch("/api/services/:id", adminAuth, async (req, res) => {
    try {
      const validation = insertServiceSchema.partial().safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid service data" });
      }
      
      // If imageUrl is being updated, delete the old file
      if (validation.data.imageUrl) {
        const items = await storage.getServices();
        const oldItem = items.find(s => s.id === req.params.id);
        if (oldItem && oldItem.imageUrl && oldItem.imageUrl !== validation.data.imageUrl) {
          await deleteUploadedFile(oldItem.imageUrl);
        }
      }
      
      const service = await storage.updateService(req.params.id, validation.data);
      if (!service) {
        return res.status(404).json({ error: "Service not found" });
      }
      wsManager.broadcastDataUpdate("services", "update", service);
      res.json(service);
    } catch (error) {
      res.status(500).json({ error: "Failed to update service" });
    }
  });

  app.delete("/api/services/:id", adminAuth, async (req, res) => {
    try {
      // Get service first to find the file URL
      const items = await storage.getServices();
      const item = items.find(s => s.id === req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Service not found" });
      }
      await deleteUploadedFile(item.imageUrl);
      await storage.deleteService(req.params.id);
      wsManager.broadcastDataUpdate("services", "delete", { id: req.params.id });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete service" });
    }
  });

  // Testimonials API routes
  app.get("/api/testimonials", async (req, res) => {
    try {
      const allTestimonials = await storage.getTestimonials();
      res.json(allTestimonials);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch testimonials" });
    }
  });

  app.post("/api/testimonials", adminAuth, async (req, res) => {
    try {
      const validation = insertTestimonialSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid testimonial data" });
      }
      const testimonial = await storage.createTestimonial(validation.data);
      wsManager.broadcastDataUpdate("testimonials", "create", testimonial);
      res.status(201).json(testimonial);
    } catch (error) {
      res.status(500).json({ error: "Failed to create testimonial" });
    }
  });

  app.patch("/api/testimonials/:id", adminAuth, async (req, res) => {
    try {
      const validation = insertTestimonialSchema.partial().safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid testimonial data" });
      }
      
      // If avatarUrl is being updated, delete the old file
      if (validation.data.avatarUrl) {
        const items = await storage.getTestimonials();
        const oldItem = items.find(t => t.id === req.params.id);
        if (oldItem && oldItem.avatarUrl && oldItem.avatarUrl !== validation.data.avatarUrl) {
          await deleteUploadedFile(oldItem.avatarUrl);
        }
      }
      
      const testimonial = await storage.updateTestimonial(req.params.id, validation.data);
      if (!testimonial) {
        return res.status(404).json({ error: "Testimonial not found" });
      }
      wsManager.broadcastDataUpdate("testimonials", "update", testimonial);
      res.json(testimonial);
    } catch (error) {
      res.status(500).json({ error: "Failed to update testimonial" });
    }
  });

  app.delete("/api/testimonials/:id", adminAuth, async (req, res) => {
    try {
      // Get testimonial first to find the file URL
      const items = await storage.getTestimonials();
      const item = items.find(t => t.id === req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Testimonial not found" });
      }
      await deleteUploadedFile(item.avatarUrl);
      await storage.deleteTestimonial(req.params.id);
      wsManager.broadcastDataUpdate("testimonials", "delete", { id: req.params.id });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete testimonial" });
    }
  });

  // Client Logos API routes
  app.get("/api/client-logos", async (req, res) => {
    try {
      const logos = await storage.getClientLogos();
      res.json(logos);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch client logos" });
    }
  });

  app.post("/api/client-logos", adminAuth, async (req, res) => {
    try {
      const validation = insertClientLogoSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid client logo data" });
      }
      const logo = await storage.createClientLogo(validation.data);
      wsManager.broadcastDataUpdate("clientLogos", "create", logo);
      res.status(201).json(logo);
    } catch (error) {
      res.status(500).json({ error: "Failed to create client logo" });
    }
  });

  app.patch("/api/client-logos/:id", adminAuth, async (req, res) => {
    try {
      const validation = insertClientLogoSchema.partial().safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid client logo data" });
      }
      
      // If logoUrl is being updated, delete the old file
      if (validation.data.logoUrl) {
        const items = await storage.getClientLogos();
        const oldItem = items.find(l => l.id === req.params.id);
        if (oldItem && oldItem.logoUrl && oldItem.logoUrl !== validation.data.logoUrl) {
          await deleteUploadedFile(oldItem.logoUrl);
        }
      }
      
      const logo = await storage.updateClientLogo(req.params.id, validation.data);
      if (!logo) {
        return res.status(404).json({ error: "Client logo not found" });
      }
      wsManager.broadcastDataUpdate("clientLogos", "update", logo);
      res.json(logo);
    } catch (error) {
      res.status(500).json({ error: "Failed to update client logo" });
    }
  });

  app.delete("/api/client-logos/:id", adminAuth, async (req, res) => {
    try {
      // Get logo first to find the file URL
      const items = await storage.getClientLogos();
      const item = items.find(l => l.id === req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Client logo not found" });
      }
      await deleteUploadedFile(item.logoUrl);
      await storage.deleteClientLogo(req.params.id);
      wsManager.broadcastDataUpdate("clientLogos", "delete", { id: req.params.id });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete client logo" });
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
      
      // Delete old uploaded file if it's being replaced (not default images)
      const images = await storage.getWebsiteImages();
      const oldImage = images.find(img => img.id === req.params.id);
      if (oldImage && oldImage.currentUrl && oldImage.currentUrl !== url) {
        // Only delete if it's an uploaded file (not default generated images)
        if (oldImage.currentUrl.startsWith("/objects/") || oldImage.currentUrl.startsWith("/attached_assets/uploads/")) {
          await deleteUploadedFile(oldImage.currentUrl);
        }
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
      // Delete old uploaded file before resetting to default
      const images = await storage.getWebsiteImages();
      const oldImage = images.find(img => img.id === req.params.id);
      if (oldImage && oldImage.currentUrl && oldImage.currentUrl !== oldImage.defaultUrl) {
        if (oldImage.currentUrl.startsWith("/objects/") || oldImage.currentUrl.startsWith("/attached_assets/uploads/")) {
          await deleteUploadedFile(oldImage.currentUrl);
        }
      }
      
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

  // Contact Messages API routes
  app.get("/api/contact-messages", adminAuth, async (req, res) => {
    try {
      const messages = await storage.getContactMessages();
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contact messages" });
    }
  });

  app.post("/api/contact-messages", contactLimiter, async (req, res) => {
    try {
      const data = insertContactMessageSchema.parse(req.body);
      const message = await storage.createContactMessage(data);
      wsManager.broadcastDataUpdate("messages", "create", message);
      res.status(201).json(message);
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({ error: "Invalid contact message format" });
      } else {
        res.status(500).json({ error: "Failed to save contact message" });
      }
    }
  });

  app.delete("/api/contact-messages/:id", adminAuth, async (req, res) => {
    try {
      await storage.deleteContactMessage(req.params.id);
      wsManager.broadcastDataUpdate("messages", "delete", { id: req.params.id });
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete contact message" });
    }
  });

  // Featured Videos routes
  app.get("/api/featured-videos", async (req, res) => {
    try {
      const videos = await storage.getFeaturedVideos();
      res.json(videos);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch featured videos" });
    }
  });

  app.post("/api/featured-videos", adminAuth, async (req, res) => {
    try {
      const data = insertFeaturedVideoSchema.parse(req.body);
      const video = await storage.createFeaturedVideo(data);
      wsManager.broadcastDataUpdate("featured_videos", "create", video);
      res.status(201).json(video);
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({ error: "Invalid video format", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create featured video" });
      }
    }
  });

  app.put("/api/featured-videos/:id", adminAuth, async (req, res) => {
    try {
      const data = insertFeaturedVideoSchema.partial().parse(req.body);
      const video = await storage.updateFeaturedVideo(req.params.id, data);
      if (!video) {
        return res.status(404).json({ error: "Featured video not found" });
      }
      wsManager.broadcastDataUpdate("featured_videos", "update", video);
      res.json(video);
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({ error: "Invalid video format", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to update featured video" });
      }
    }
  });

  app.patch("/api/featured-videos/:id", adminAuth, async (req, res) => {
    try {
      const data = insertFeaturedVideoSchema.partial().parse(req.body);
      const video = await storage.updateFeaturedVideo(req.params.id, data);
      if (!video) {
        return res.status(404).json({ error: "Featured video not found" });
      }
      wsManager.broadcastDataUpdate("featured_videos", "update", video);
      res.json(video);
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({ error: "Invalid video format", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to update featured video" });
      }
    }
  });

  app.delete("/api/featured-videos/:id", adminAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteFeaturedVideo(req.params.id);
      if (deleted) {
        await deleteUploadedFile(deleted.videoUrl);
        await deleteUploadedFile(deleted.thumbnailUrl);
      }
      wsManager.broadcastDataUpdate("featured_videos", "delete", { id: req.params.id });
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete featured video" });
    }
  });

  app.post("/api/featured-videos/reorder", adminAuth, async (req, res) => {
    try {
      const { items } = req.body;
      if (!Array.isArray(items)) {
        return res.status(400).json({ error: "Items must be an array" });
      }
      await storage.reorderFeaturedVideos(items);
      wsManager.broadcastDataUpdate("featured_videos", "reorder", items);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to reorder featured videos" });
    }
  });

  app.post("/api/upload", uploadLimiter, adminAuth, upload.single("file"), (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }
      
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

  app.get("/robots.txt", (req, res) => {
    const host = req.get("host") || "localhost";
    const protocol = req.secure ? "https" : "http";
    const baseUrl = `${protocol}://${host}`;
    
    res.type("text/plain");
    res.send(`User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`);
  });

  app.get("/sitemap.xml", async (req, res) => {
    const host = req.get("host") || "localhost";
    const protocol = req.secure ? "https" : "http";
    const baseUrl = `${protocol}://${host}`;
    
    const staticPages = [
      { url: "/", priority: "1.0", changefreq: "weekly" },
      { url: "/services", priority: "0.9", changefreq: "weekly" },
      { url: "/portfolio", priority: "0.9", changefreq: "weekly" },
      { url: "/about", priority: "0.8", changefreq: "monthly" },
      { url: "/contact", priority: "0.8", changefreq: "monthly" },
      { url: "/blog", priority: "0.7", changefreq: "weekly" },
    ];

    let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

    for (const page of staticPages) {
      sitemap += `
  <url>
    <loc>${baseUrl}${page.url}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`;
    }

    sitemap += `
</urlset>`;

    res.type("application/xml");
    res.send(sitemap);
  });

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
