import { 
  type User, type InsertUser, 
  type PortfolioItem, type InsertPortfolioItem, 
  type PortfolioCategory, type InsertPortfolioCategory,
  type Service, type InsertService,
  type Testimonial, type InsertTestimonial,
  type ClientLogo, type InsertClientLogo,
  type WebsiteImage, type InsertWebsiteImage, 
  type SiteContent, type InsertSiteContent,
  type ContactMessage, type InsertContactMessage,
  type FeaturedPortfolioItem,
  type FeaturedVideo, type InsertFeaturedVideo,
  portfolioItems, users, websiteImages, siteContent, portfolioCategories, services, testimonials, clientLogos, contactMessages, featuredPortfolioItems, featuredVideos 
} from "@shared/schema";
import { db } from "./db";
import { eq, sql, asc, desc, isNull } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Portfolio category methods (hierarchical)
  getPortfolioCategories(): Promise<PortfolioCategory[]>;
  getMainCategories(): Promise<PortfolioCategory[]>;
  getSubCategories(parentId: string): Promise<PortfolioCategory[]>;
  createPortfolioCategory(category: InsertPortfolioCategory): Promise<PortfolioCategory>;
  updatePortfolioCategory(id: string, category: Partial<InsertPortfolioCategory>): Promise<PortfolioCategory | undefined>;
  deletePortfolioCategory(id: string): Promise<void>;
  
  // Portfolio methods
  getPortfolioItems(): Promise<PortfolioItem[]>;
  getPortfolioItemsByCategory(category: string): Promise<PortfolioItem[]>;
  getPortfolioItemsBySubCategory(subCategoryId: string): Promise<PortfolioItem[]>;
  createPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem>;
  deletePortfolioItem(id: string): Promise<void>;
  updatePortfolioItem(id: string, item: Partial<InsertPortfolioItem>): Promise<PortfolioItem | undefined>;
  reorderPortfolioItems(items: { id: string; sortOrder: number }[]): Promise<void>;
  
  // Service methods
  getServices(): Promise<Service[]>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: string, service: Partial<InsertService>): Promise<Service | undefined>;
  deleteService(id: string): Promise<void>;
  
  // Testimonial methods
  getTestimonials(): Promise<Testimonial[]>;
  createTestimonial(testimonial: InsertTestimonial): Promise<Testimonial>;
  updateTestimonial(id: string, testimonial: Partial<InsertTestimonial>): Promise<Testimonial | undefined>;
  deleteTestimonial(id: string): Promise<void>;
  
  // Client Logo methods
  getClientLogos(): Promise<ClientLogo[]>;
  createClientLogo(logo: InsertClientLogo): Promise<ClientLogo>;
  updateClientLogo(id: string, logo: Partial<InsertClientLogo>): Promise<ClientLogo | undefined>;
  deleteClientLogo(id: string): Promise<void>;
  
  // Website images methods
  getWebsiteImages(): Promise<WebsiteImage[]>;
  updateWebsiteImage(id: string, url: string): Promise<WebsiteImage | undefined>;
  resetWebsiteImage(id: string): Promise<WebsiteImage | undefined>;
  initializeWebsiteImages(): Promise<void>;
  
  // Site content methods
  getSiteContent(): Promise<SiteContent[]>;
  getSiteContentBySection(section: string): Promise<SiteContent[]>;
  updateSiteContent(id: string, value: string): Promise<SiteContent | undefined>;
  initializeSiteContent(): Promise<void>;

  // Contact message methods
  getContactMessages(): Promise<ContactMessage[]>;
  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;
  deleteContactMessage(id: string): Promise<void>;

  // Featured portfolio methods
  getFeaturedPortfolioItems(): Promise<(FeaturedPortfolioItem & { portfolioItem: PortfolioItem })[]>;
  setFeaturedPortfolioItems(items: { portfolioItemId: string; sortOrder: number }[]): Promise<void>;

  // Featured videos methods
  getFeaturedVideos(): Promise<FeaturedVideo[]>;
  createFeaturedVideo(video: InsertFeaturedVideo): Promise<FeaturedVideo>;
  updateFeaturedVideo(id: string, video: Partial<InsertFeaturedVideo>): Promise<FeaturedVideo | undefined>;
  deleteFeaturedVideo(id: string): Promise<FeaturedVideo | undefined>;
  reorderFeaturedVideos(items: { id: string; sortOrder: number }[]): Promise<void>;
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

  // Portfolio Categories (hierarchical)
  async getPortfolioCategories(): Promise<PortfolioCategory[]> {
    return db.select().from(portfolioCategories).orderBy(asc(portfolioCategories.sortOrder));
  }

  async getMainCategories(): Promise<PortfolioCategory[]> {
    return db.select().from(portfolioCategories).where(isNull(portfolioCategories.parentId)).orderBy(asc(portfolioCategories.sortOrder));
  }

  async getSubCategories(parentId: string): Promise<PortfolioCategory[]> {
    return db.select().from(portfolioCategories).where(eq(portfolioCategories.parentId, parentId)).orderBy(asc(portfolioCategories.sortOrder));
  }

  async createPortfolioCategory(category: InsertPortfolioCategory): Promise<PortfolioCategory> {
    const result = await db.insert(portfolioCategories).values(category).returning();
    return result[0];
  }

  async updatePortfolioCategory(id: string, category: Partial<InsertPortfolioCategory>): Promise<PortfolioCategory | undefined> {
    const result = await db.update(portfolioCategories).set(category).where(eq(portfolioCategories.id, id)).returning();
    return result[0];
  }

  async deletePortfolioCategory(id: string): Promise<void> {
    await db.delete(portfolioCategories).where(eq(portfolioCategories.id, id));
  }

  // Portfolio Items
  async getPortfolioItems(): Promise<PortfolioItem[]> {
    return db.select().from(portfolioItems).orderBy(asc(portfolioItems.sortOrder), desc(portfolioItems.createdAt));
  }

  async getPortfolioItemsByCategory(category: string): Promise<PortfolioItem[]> {
    return db.select().from(portfolioItems).where(eq(portfolioItems.category, category)).orderBy(asc(portfolioItems.sortOrder));
  }

  async getPortfolioItemsBySubCategory(subCategoryId: string): Promise<PortfolioItem[]> {
    return db.select().from(portfolioItems).where(eq(portfolioItems.subCategoryId, subCategoryId)).orderBy(asc(portfolioItems.sortOrder));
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

  async reorderPortfolioItems(items: { id: string; sortOrder: number }[]): Promise<void> {
    for (const item of items) {
      await db.update(portfolioItems)
        .set({ sortOrder: item.sortOrder })
        .where(eq(portfolioItems.id, item.id));
    }
  }

  // Services
  async getServices(): Promise<Service[]> {
    return db.select().from(services).orderBy(asc(services.sortOrder));
  }

  async createService(service: InsertService): Promise<Service> {
    const result = await db.insert(services).values(service).returning();
    return result[0];
  }

  async updateService(id: string, service: Partial<InsertService>): Promise<Service | undefined> {
    const result = await db.update(services).set(service).where(eq(services.id, id)).returning();
    return result[0];
  }

  async deleteService(id: string): Promise<void> {
    await db.delete(services).where(eq(services.id, id));
  }

  // Testimonials
  async getTestimonials(): Promise<Testimonial[]> {
    return db.select().from(testimonials).orderBy(asc(testimonials.sortOrder));
  }

  async createTestimonial(testimonial: InsertTestimonial): Promise<Testimonial> {
    const result = await db.insert(testimonials).values(testimonial).returning();
    return result[0];
  }

  async updateTestimonial(id: string, testimonial: Partial<InsertTestimonial>): Promise<Testimonial | undefined> {
    const result = await db.update(testimonials).set(testimonial).where(eq(testimonials.id, id)).returning();
    return result[0];
  }

  async deleteTestimonial(id: string): Promise<void> {
    await db.delete(testimonials).where(eq(testimonials.id, id));
  }

  // Client Logos
  async getClientLogos(): Promise<ClientLogo[]> {
    return db.select().from(clientLogos).orderBy(asc(clientLogos.sortOrder));
  }

  async createClientLogo(logo: InsertClientLogo): Promise<ClientLogo> {
    const result = await db.insert(clientLogos).values(logo).returning();
    return result[0];
  }

  async updateClientLogo(id: string, logo: Partial<InsertClientLogo>): Promise<ClientLogo | undefined> {
    const result = await db.update(clientLogos).set(logo).where(eq(clientLogos.id, id)).returning();
    return result[0];
  }

  async deleteClientLogo(id: string): Promise<void> {
    await db.delete(clientLogos).where(eq(clientLogos.id, id));
  }

  // Website Images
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

  // Site Content
  async getSiteContent(): Promise<SiteContent[]> {
    return db.select().from(siteContent);
  }

  async getSiteContentBySection(section: string): Promise<SiteContent[]> {
    return db.select().from(siteContent).where(eq(siteContent.section, section));
  }

  async updateSiteContent(id: string, value: string): Promise<SiteContent | undefined> {
    const result = await db.update(siteContent)
      .set({ value, updatedAt: sql`now()` })
      .where(eq(siteContent.id, id))
      .returning();
    return result[0];
  }

  async initializeSiteContent(): Promise<void> {
    const existing = await db.select().from(siteContent);
    if (existing.length > 0) return;

    const defaultContent: InsertSiteContent[] = [
      // Hero Section
      { id: "hero-badge", section: "hero", key: "badge", value: "Premium Creative Agency", type: "text" },
      { id: "hero-title1", section: "hero", key: "title1", value: "We Craft Digital", type: "text" },
      { id: "hero-title2", section: "hero", key: "title2", value: "Masterpieces.", type: "text" },
      { id: "hero-description", section: "hero", key: "description", value: "Crafting exceptional digital experiences through innovative design and cutting-edge technology.", type: "textarea" },
      
      // Services Section
      { id: "services-title", section: "services", key: "title", value: "Our Expertise", type: "text" },
      { id: "services-description", section: "services", key: "description", value: "We offer a comprehensive suite of creative services designed to help your business thrive in the digital landscape.", type: "textarea" },
      
      // About Section
      { id: "about-title", section: "about", key: "title", value: "About Lumina", type: "text" },
      { id: "about-description", section: "about", key: "description", value: "At Lumina, we are passionate about transforming ideas into stunning digital experiences. Our team of creative experts combines innovative design with cutting-edge technology to deliver exceptional results that exceed expectations.", type: "textarea" },
      
      // Contact Section
      { id: "contact-title", section: "contact", key: "title", value: "Get In Touch", type: "text" },
      { id: "contact-description", section: "contact", key: "description", value: "Ready to start your project? We'd love to hear from you.", type: "textarea" },
      { id: "contact-email", section: "contact", key: "email", value: "hello@lumina.agency", type: "text" },
      { id: "contact-phone", section: "contact", key: "phone", value: "+1 (555) 123-4567", type: "text" },
      { id: "contact-address", section: "contact", key: "address", value: "123 Creative Street, Design District, NY 10001", type: "text" },
      
      // Footer
      { id: "footer-copyright", section: "footer", key: "copyright", value: "© 2024 Lumina Creative Agency. All rights reserved.", type: "text" },
      { id: "footer-tagline", section: "footer", key: "tagline", value: "Crafting Digital Excellence", type: "text" },
    ];

    await db.insert(siteContent).values(defaultContent);
  }

  // Contact Messages
  async getContactMessages(): Promise<ContactMessage[]> {
    return db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
  }

  async createContactMessage(message: InsertContactMessage): Promise<ContactMessage> {
    const result = await db.insert(contactMessages).values(message).returning();
    return result[0];
  }

  async deleteContactMessage(id: string): Promise<void> {
    await db.delete(contactMessages).where(eq(contactMessages.id, id));
  }

  // Featured Portfolio Items
  async getFeaturedPortfolioItems(): Promise<(FeaturedPortfolioItem & { portfolioItem: PortfolioItem })[]> {
    const featured = await db.select().from(featuredPortfolioItems).orderBy(asc(featuredPortfolioItems.sortOrder)).limit(4);
    const results: (FeaturedPortfolioItem & { portfolioItem: PortfolioItem })[] = [];
    
    for (const item of featured) {
      const portfolioItem = await db.select().from(portfolioItems).where(eq(portfolioItems.id, item.portfolioItemId)).limit(1);
      if (portfolioItem[0]) {
        results.push({ ...item, portfolioItem: portfolioItem[0] });
      }
    }
    
    return results;
  }

  async setFeaturedPortfolioItems(items: { portfolioItemId: string; sortOrder: number }[]): Promise<void> {
    const limitedItems = items.slice(0, 4);
    // Neon HTTP driver doesn't support transactions, so we do this sequentially
    await db.delete(featuredPortfolioItems);
    if (limitedItems.length > 0) {
      await db.insert(featuredPortfolioItems).values(limitedItems);
    }
  }

  // Featured Videos
  async getFeaturedVideos(): Promise<FeaturedVideo[]> {
    return db.select().from(featuredVideos).orderBy(asc(featuredVideos.sortOrder));
  }

  async createFeaturedVideo(video: InsertFeaturedVideo): Promise<FeaturedVideo> {
    const result = await db.insert(featuredVideos).values(video).returning();
    return result[0];
  }

  async updateFeaturedVideo(id: string, video: Partial<InsertFeaturedVideo>): Promise<FeaturedVideo | undefined> {
    const result = await db.update(featuredVideos).set(video).where(eq(featuredVideos.id, id)).returning();
    return result[0];
  }

  async deleteFeaturedVideo(id: string): Promise<FeaturedVideo | undefined> {
    const result = await db.delete(featuredVideos).where(eq(featuredVideos.id, id)).returning();
    return result[0];
  }

  async reorderFeaturedVideos(items: { id: string; sortOrder: number }[]): Promise<void> {
    for (const item of items) {
      await db.update(featuredVideos)
        .set({ sortOrder: item.sortOrder })
        .where(eq(featuredVideos.id, item.id));
    }
  }
}

export const storage = new DbStorage();
