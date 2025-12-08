import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const portfolioCategories = pgTable("portfolio_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  description: text("description"),
  parentId: varchar("parent_id"),
  sortOrder: integer("sort_order").default(0),
  createdAt: varchar("created_at").default(sql`now()`),
});

export const portfolioItems = pgTable("portfolio_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  category: text("category").notNull(),
  subCategoryId: varchar("sub_category_id"),
  image: text("image").notNull(),
  client: text("client"),
  isVideo: integer("is_video").default(0),
  sortOrder: integer("sort_order").default(0),
  createdAt: varchar("created_at").default(sql`now()`),
});

export const services = pgTable("services", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon"),
  imageUrl: text("image_url"),
  features: text("features").array(),
  price: text("price"),
  sortOrder: integer("sort_order").default(0),
  createdAt: varchar("created_at").default(sql`now()`),
});

export const testimonials = pgTable("testimonials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  role: text("role").notNull(),
  company: text("company"),
  quote: text("quote").notNull(),
  avatarUrl: text("avatar_url"),
  rating: integer("rating").default(5),
  sortOrder: integer("sort_order").default(0),
  createdAt: varchar("created_at").default(sql`now()`),
});

export const clientLogos = pgTable("client_logos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  logoUrl: text("logo_url").notNull(),
  websiteUrl: text("website_url"),
  sortOrder: integer("sort_order").default(0),
  createdAt: varchar("created_at").default(sql`now()`),
});

export const websiteImages = pgTable("website_images", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  section: text("section").notNull(),
  defaultUrl: text("default_url").notNull(),
  currentUrl: text("current_url").notNull(),
  updatedAt: varchar("updated_at").default(sql`now()`),
});

export const siteContent = pgTable("site_content", {
  id: varchar("id").primaryKey(),
  section: text("section").notNull(),
  key: text("key").notNull(),
  value: text("value").notNull(),
  type: text("type").notNull().default("text"),
  updatedAt: varchar("updated_at").default(sql`now()`),
});

export const contactMessages = pgTable("contact_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const featuredPortfolioItems = pgTable("featured_portfolio_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  portfolioItemId: varchar("portfolio_item_id").notNull(),
  sortOrder: integer("sort_order").default(0),
  createdAt: varchar("created_at").default(sql`now()`),
});

export const featuredVideos = pgTable("featured_videos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  brandName: text("brand_name").notNull(),
  description: text("description").notNull(),
  videoUrl: text("video_url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  sortOrder: integer("sort_order").default(0),
  createdAt: varchar("created_at").default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertPortfolioCategorySchema = createInsertSchema(portfolioCategories).omit({
  id: true,
  createdAt: true,
});

export const insertPortfolioSchema = createInsertSchema(portfolioItems).omit({
  id: true,
  createdAt: true,
});

export const insertServiceSchema = createInsertSchema(services).omit({
  id: true,
  createdAt: true,
});

export const insertTestimonialSchema = createInsertSchema(testimonials).omit({
  id: true,
  createdAt: true,
});

export const insertClientLogoSchema = createInsertSchema(clientLogos).omit({
  id: true,
  createdAt: true,
});

export const insertWebsiteImageSchema = createInsertSchema(websiteImages).omit({
  updatedAt: true,
});

export const insertSiteContentSchema = createInsertSchema(siteContent).omit({
  updatedAt: true,
});

export const insertContactMessageSchema = createInsertSchema(contactMessages).omit({
  id: true,
  createdAt: true,
});

export const insertFeaturedPortfolioItemSchema = createInsertSchema(featuredPortfolioItems).omit({
  id: true,
  createdAt: true,
});

export const insertFeaturedVideoSchema = createInsertSchema(featuredVideos).omit({
  id: true,
  createdAt: true,
}).extend({
  thumbnailUrl: z.string().nullable().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertPortfolioCategory = z.infer<typeof insertPortfolioCategorySchema>;
export type PortfolioCategory = typeof portfolioCategories.$inferSelect;
export type InsertPortfolioItem = z.infer<typeof insertPortfolioSchema>;
export type PortfolioItem = typeof portfolioItems.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type Service = typeof services.$inferSelect;
export type InsertTestimonial = z.infer<typeof insertTestimonialSchema>;
export type Testimonial = typeof testimonials.$inferSelect;
export type InsertClientLogo = z.infer<typeof insertClientLogoSchema>;
export type ClientLogo = typeof clientLogos.$inferSelect;
export type InsertWebsiteImage = z.infer<typeof insertWebsiteImageSchema>;
export type WebsiteImage = typeof websiteImages.$inferSelect;
export type InsertSiteContent = z.infer<typeof insertSiteContentSchema>;
export type SiteContent = typeof siteContent.$inferSelect;
export type InsertContactMessage = z.infer<typeof insertContactMessageSchema>;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type InsertFeaturedPortfolioItem = z.infer<typeof insertFeaturedPortfolioItemSchema>;
export type FeaturedPortfolioItem = typeof featuredPortfolioItems.$inferSelect;
export type InsertFeaturedVideo = z.infer<typeof insertFeaturedVideoSchema>;
export type FeaturedVideo = typeof featuredVideos.$inferSelect;
