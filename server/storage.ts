import { type User, type InsertUser, type PortfolioItem, type InsertPortfolioItem, type Asset, type InsertAsset, type WebsiteImage, type InsertWebsiteImage, portfolioItems, users, assets, websiteImages } from "@shared/schema";
import { db } from "./db";
import { randomUUID } from "crypto";
import { eq, sql } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Portfolio methods
  getPortfolioItems(): Promise<PortfolioItem[]>;
  getPortfolioItemsByCategory(category: string): Promise<PortfolioItem[]>;
  createPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem>;
  deletePortfolioItem(id: string): Promise<void>;
  updatePortfolioItem(id: string, item: Partial<InsertPortfolioItem>): Promise<PortfolioItem | undefined>;
  
  // Asset methods
  getAssets(): Promise<Asset[]>;
  getAssetsByType(type: string): Promise<Asset[]>;
  createAsset(asset: InsertAsset): Promise<Asset>;
  deleteAsset(id: string): Promise<void>;
  updateAsset(id: string, asset: Partial<InsertAsset>): Promise<Asset | undefined>;
  
  // Website images methods
  getWebsiteImages(): Promise<WebsiteImage[]>;
  updateWebsiteImage(id: string, url: string): Promise<WebsiteImage | undefined>;
  resetWebsiteImage(id: string): Promise<WebsiteImage | undefined>;
  initializeWebsiteImages(): Promise<void>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const user = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return user[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const user = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return user[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async getPortfolioItems(): Promise<PortfolioItem[]> {
    return db.select().from(portfolioItems).orderBy(portfolioItems.createdAt);
  }

  async getPortfolioItemsByCategory(category: string): Promise<PortfolioItem[]> {
    return db.select().from(portfolioItems).where(eq(portfolioItems.category, category));
  }

  async createPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem> {
    const result = await db.insert(portfolioItems).values(item).returning();
    return result[0];
  }

  async deletePortfolioItem(id: string): Promise<void> {
    await db.delete(portfolioItems).where(eq(portfolioItems.id, id));
  }

  async updatePortfolioItem(id: string, item: Partial<InsertPortfolioItem>): Promise<PortfolioItem | undefined> {
    const result = await db.update(portfolioItems).set(item).where(eq(portfolioItems.id, id)).returning();
    return result[0];
  }

  async getAssets(): Promise<Asset[]> {
    return db.select().from(assets).orderBy(assets.createdAt);
  }

  async getAssetsByType(type: string): Promise<Asset[]> {
    return db.select().from(assets).where(eq(assets.type, type));
  }

  async createAsset(asset: InsertAsset): Promise<Asset> {
    const result = await db.insert(assets).values(asset).returning();
    return result[0];
  }

  async deleteAsset(id: string): Promise<void> {
    await db.delete(assets).where(eq(assets.id, id));
  }

  async updateAsset(id: string, asset: Partial<InsertAsset>): Promise<Asset | undefined> {
    const result = await db.update(assets).set(asset).where(eq(assets.id, id)).returning();
    return result[0];
  }

  async getWebsiteImages(): Promise<WebsiteImage[]> {
    return db.select().from(websiteImages);
  }

  async updateWebsiteImage(id: string, url: string): Promise<WebsiteImage | undefined> {
    const result = await db.update(websiteImages)
      .set({ currentUrl: url, updatedAt: sql`now()` })
      .where(eq(websiteImages.id, id))
      .returning();
    return result[0];
  }

  async resetWebsiteImage(id: string): Promise<WebsiteImage | undefined> {
    const image = await db.select().from(websiteImages).where(eq(websiteImages.id, id)).limit(1);
    if (!image[0]) return undefined;
    
    const result = await db.update(websiteImages)
      .set({ currentUrl: image[0].defaultUrl, updatedAt: sql`now()` })
      .where(eq(websiteImages.id, id))
      .returning();
    return result[0];
  }

  async initializeWebsiteImages(): Promise<void> {
    const existing = await db.select().from(websiteImages);
    if (existing.length > 0) return;

    const defaultImages: InsertWebsiteImage[] = [
      {
        id: "web-dev-service",
        name: "Web Development Service",
        location: "Home & Services",
        section: "services",
        defaultUrl: "/attached_assets/generated_images/abstract_3d_glass_spheres_representing_web_development.png",
        currentUrl: "/attached_assets/generated_images/abstract_3d_glass_spheres_representing_web_development.png",
      },
      {
        id: "graphic-design-service",
        name: "Graphic Design Service",
        location: "Home & Services",
        section: "services",
        defaultUrl: "/attached_assets/generated_images/abstract_floating_paper_shapes_for_graphic_design.png",
        currentUrl: "/attached_assets/generated_images/abstract_floating_paper_shapes_for_graphic_design.png",
      },
      {
        id: "video-editing-service",
        name: "Video Editing Service",
        location: "Home & Services",
        section: "services",
        defaultUrl: "/attached_assets/generated_images/abstract_motion_lines_for_video_editing_service.png",
        currentUrl: "/attached_assets/generated_images/abstract_motion_lines_for_video_editing_service.png",
      },
      {
        id: "about-page",
        name: "About Page Image",
        location: "About",
        section: "about",
        defaultUrl: "/attached_assets/generated_images/bright_minimal_office_interior_for_about_us_page.png",
        currentUrl: "/attached_assets/generated_images/bright_minimal_office_interior_for_about_us_page.png",
      },
    ];

    await db.insert(websiteImages).values(defaultImages);
  }
}

export const storage = new DbStorage();
