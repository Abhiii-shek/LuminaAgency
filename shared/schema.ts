import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const portfolioItems = pgTable("portfolio_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  category: text("category").notNull(), // web, graphic, video
  image: text("image").notNull(),
  client: text("client"),
  isVideo: integer("is_video").default(0),
  createdAt: varchar("created_at").default(sql`now()`),
});

export const assets = pgTable("assets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // portfolio, hero, service, about, etc
  url: text("url").notNull(),
  mimeType: text("mime_type"),
  createdAt: varchar("created_at").default(sql`now()`),
});

export const websiteImages = pgTable("website_images", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(), // Home, Services, About, etc
  section: text("section").notNull(), // hero, services, about, etc
  defaultUrl: text("default_url").notNull(),
  currentUrl: text("current_url").notNull(),
  updatedAt: varchar("updated_at").default(sql`now()`),
});

export const siteContent = pgTable("site_content", {
  id: varchar("id").primaryKey(),
  section: text("section").notNull(), // hero, services, about, contact, footer
  key: text("key").notNull(), // title, subtitle, description, etc
  value: text("value").notNull(),
  type: text("type").notNull().default("text"), // text, textarea, link
  updatedAt: varchar("updated_at").default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertPortfolioSchema = createInsertSchema(portfolioItems).omit({
  id: true,
  createdAt: true,
});

export const insertAssetSchema = createInsertSchema(assets).omit({
  id: true,
  createdAt: true,
});

export const insertWebsiteImageSchema = createInsertSchema(websiteImages).omit({
  updatedAt: true,
});

export const insertSiteContentSchema = createInsertSchema(siteContent).omit({
  updatedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertPortfolioItem = z.infer<typeof insertPortfolioSchema>;
export type PortfolioItem = typeof portfolioItems.$inferSelect;
export type InsertAsset = z.infer<typeof insertAssetSchema>;
export type Asset = typeof assets.$inferSelect;
export type InsertWebsiteImage = z.infer<typeof insertWebsiteImageSchema>;
export type WebsiteImage = typeof websiteImages.$inferSelect;
export type InsertSiteContent = z.infer<typeof insertSiteContentSchema>;
export type SiteContent = typeof siteContent.$inferSelect;
