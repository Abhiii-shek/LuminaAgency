import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Mail, Plus, LogOut, Loader2, Upload, Pencil, RotateCcw, Globe, X, Check, ImageIcon, FileText, Save, Star, Briefcase, Tag, MessageSquare, Wifi, WifiOff, GripVertical } from "lucide-react";
import { format } from "date-fns";
import { useWebSocket } from "@/hooks/useWebSocket";
import { FileUploadBox } from "@/components/FileUploadBox";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, rectSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

interface PortfolioCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parentId?: string | null;
  sortOrder?: number;
  createdAt?: string;
}

interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  subCategoryId?: string | null;
  image: string;
  client?: string;
  isVideo: number;
  sortOrder?: number;
  createdAt?: string;
}

interface Service {
  id: string;
  title: string;
  description: string;
  icon?: string;
  imageUrl?: string;
  features?: string[];
  price?: string;
  sortOrder?: number;
  createdAt?: string;
}

interface Testimonial {
  id: string;
  name: string;
  role: string;
  company?: string;
  quote: string;
  avatarUrl?: string;
  rating?: number;
  sortOrder?: number;
  createdAt?: string;
}

interface ClientLogo {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl?: string;
  sortOrder?: number;
  createdAt?: string;
}

interface WebsiteImage {
  id: string;
  name: string;
  location: string;
  section: string;
  defaultUrl: string;
  currentUrl: string;
  updatedAt?: string;
}

interface SiteContent {
  id: string;
  section: string;
  key: string;
  value: string;
  type: string;
  updatedAt?: string;
}

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp", "video/mp4", "video/webm"];

interface SortablePortfolioCardProps {
  item: PortfolioItem;
  categories: PortfolioCategory[];
  isEditing: boolean;
  editForm: Partial<PortfolioItem>;
  editPreview: string | null;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  onDelete: () => void;
  onEditFormChange: (form: Partial<PortfolioItem>) => void;
  onFileSelect: (file: File) => void;
  onFileClear: () => void;
}

function SortablePortfolioCard({
  item,
  categories,
  isEditing,
  editForm,
  editPreview,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onDelete,
  onEditFormChange,
  onFileSelect,
  onFileClear
}: SortablePortfolioCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : 1
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`bg-[#0A0E27] rounded-lg overflow-hidden ${isDragging ? 'ring-2 ring-[#00D9FF]' : ''}`}
      data-testid={`card-portfolio-${item.id}`}
    >
      <div className="aspect-video relative">
        {!isEditing && (
          <div 
            {...attributes} 
            {...listeners} 
            className="absolute top-2 left-2 z-10 p-1.5 bg-black/60 rounded cursor-grab hover:bg-[#00D9FF]/20 transition-colors"
            title="Drag to reorder"
            data-testid={`drag-portfolio-${item.id}`}
          >
            <GripVertical className="w-4 h-4 text-white" />
          </div>
        )}
        {item.isVideo ? (
          <video src={item.image} className="w-full h-full object-cover" />
        ) : (
          <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
        )}
      </div>
      <div className="p-4">
        {isEditing ? (
          <div className="space-y-2">
            <Input 
              value={editForm.title || ""} 
              onChange={(e) => onEditFormChange({ ...editForm, title: e.target.value })} 
              className="bg-[#1a1f3a] border-[#2a2f4a] text-white" 
              placeholder="Title" 
            />
            <Select value={editForm.category} onValueChange={(v) => onEditFormChange({ ...editForm, category: v })}>
              <SelectTrigger className="bg-[#1a1f3a] border-[#2a2f4a] text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FileUploadBox
              currentUrl={item.image}
              previewUrl={editPreview}
              onFileSelect={onFileSelect}
              onClear={onFileClear}
              allowVideo={true}
              compact={true}
              testId={`edit-portfolio-${item.id}`}
            />
            <div className="flex gap-2">
              <Button onClick={onSaveEdit} size="sm" className="bg-green-600 hover:bg-green-700"><Check className="w-4 h-4" /></Button>
              <Button onClick={onCancelEdit} size="sm" variant="outline"><X className="w-4 h-4" /></Button>
            </div>
          </div>
        ) : (
          <>
            <h4 className="font-medium text-white">{item.title}</h4>
            <p className="text-sm text-gray-400">
              {item.category}
              {item.subCategoryId && (() => {
                const subCat = categories.find(c => c.id === item.subCategoryId);
                return subCat ? ` → ${subCat.name}` : "";
              })()}
              {item.client && ` • ${item.client}`}
            </p>
            <div className="flex gap-2 mt-2">
              <Button onClick={onStartEdit} size="sm" variant="outline"><Pencil className="w-4 h-4" /></Button>
              <Button onClick={onDelete} size="sm" variant="outline" className="text-red-500 border-red-500"><Trash2 className="w-4 h-4" /></Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface SortableFeaturedCardProps {
  id: string;
  item: PortfolioItem;
  onRemove: () => void;
}

function SortableFeaturedCard({ id, item, onRemove }: SortableFeaturedCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 bg-[#0A0E27] p-3 rounded-lg border border-[#2a2f4a] group"
      data-testid={`card-featured-${item.id}`}
    >
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1 hover:bg-[#2a2f4a] rounded">
        <GripVertical className="w-5 h-5 text-gray-400" />
      </div>
      <div className="w-16 h-16 flex-shrink-0 rounded overflow-hidden">
        {item.isVideo ? (
          <video src={item.image} className="w-full h-full object-cover" muted />
        ) : (
          <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-white truncate">{item.title}</h4>
        <p className="text-sm text-gray-400 truncate">{item.category}</p>
      </div>
      <Button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onRemove();
        }}
        size="sm"
        variant="outline"
        className="text-red-500 border-red-500 hover:bg-red-500/10 flex-shrink-0"
        data-testid={`button-remove-featured-${item.id}`}
      >
        <X className="w-4 h-4" />
      </Button>
    </div>
  );
}

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authToken, setAuthToken] = useState("");
  const [password, setPassword] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [categories, setCategories] = useState<PortfolioCategory[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [clientLogos, setClientLogos] = useState<ClientLogo[]>([]);
  const [websiteImages, setWebsiteImages] = useState<WebsiteImage[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContent[]>([]);
  const [featuredItems, setFeaturedItems] = useState<{ id: string; portfolioItemId: string; sortOrder: number; portfolioItem: PortfolioItem }[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  
  // Category form (hierarchical)
  const [categoryForm, setCategoryForm] = useState({ name: "", slug: "", description: "", parentId: "" });
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editCategoryForm, setEditCategoryForm] = useState<Partial<PortfolioCategory>>({});
  const [selectedMainCategory, setSelectedMainCategory] = useState<string | null>(null);
  
  // Portfolio form
  const [portfolioForm, setPortfolioForm] = useState({ title: "", category: "", subCategoryId: "", client: "", isVideo: 0, imageUrl: "" });
  const [portfolioUseFile, setPortfolioUseFile] = useState(true);
  const [editingPortfolio, setEditingPortfolio] = useState<string | null>(null);
  const [editPortfolioForm, setEditPortfolioForm] = useState<Partial<PortfolioItem>>({});
  
  // Service form
  const [serviceForm, setServiceForm] = useState({ title: "", description: "", icon: "", imageUrl: "", features: "", price: "" });
  const [serviceUseFile, setServiceUseFile] = useState(true);
  const [editingService, setEditingService] = useState<string | null>(null);
  const [editServiceForm, setEditServiceForm] = useState<Partial<Service & { featuresText?: string }>>({});
  
  // Testimonial form
  const [testimonialForm, setTestimonialForm] = useState({ name: "", role: "", company: "", quote: "", avatarUrl: "", rating: 5 });
  const [testimonialUseFile, setTestimonialUseFile] = useState(true);
  const [editingTestimonial, setEditingTestimonial] = useState<string | null>(null);
  const [editTestimonialForm, setEditTestimonialForm] = useState<Partial<Testimonial>>({});
  
  // Client Logo form
  const [clientLogoForm, setClientLogoForm] = useState({ name: "", logoUrl: "", websiteUrl: "" });
  const [clientLogoUseFile, setClientLogoUseFile] = useState(true);
  const [editingClientLogo, setEditingClientLogo] = useState<string | null>(null);
  const [editClientLogoForm, setEditClientLogoForm] = useState<Partial<ClientLogo>>({});
  
  // Website image URL input per image
  const [websiteImageUrls, setWebsiteImageUrls] = useState<Record<string, string>>({});
  const [websiteImageUseFile, setWebsiteImageUseFile] = useState<Record<string, boolean>>({});
  
  // File upload states
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSpeed, setUploadSpeed] = useState<string>("");
  const [uploadEta, setUploadEta] = useState<string>("");
  const uploadAbortRef = useRef<XMLHttpRequest | null>(null);
  
  // Portfolio file upload
  const [portfolioFile, setPortfolioFile] = useState<File | null>(null);
  const [portfolioPreview, setPortfolioPreview] = useState<string | null>(null);
  const portfolioInputRef = useRef<HTMLInputElement>(null);
  
  // Service file upload
  const [serviceFile, setServiceFile] = useState<File | null>(null);
  const [servicePreview, setServicePreview] = useState<string | null>(null);
  const serviceInputRef = useRef<HTMLInputElement>(null);
  
  // Testimonial file upload
  const [testimonialFile, setTestimonialFile] = useState<File | null>(null);
  const [testimonialPreview, setTestimonialPreview] = useState<string | null>(null);
  const testimonialInputRef = useRef<HTMLInputElement>(null);
  
  // Client Logo file upload
  const [clientLogoFile, setClientLogoFile] = useState<File | null>(null);
  const [clientLogoPreview, setClientLogoPreview] = useState<string | null>(null);
  const clientLogoInputRef = useRef<HTMLInputElement>(null);
  
  // Website image file upload (per image)
  const [websiteImageFiles, setWebsiteImageFiles] = useState<Record<string, File>>({});
  const [websiteImagePreviews, setWebsiteImagePreviews] = useState<Record<string, string>>({});
  
  // Edit portfolio file upload
  const [editPortfolioFile, setEditPortfolioFile] = useState<File | null>(null);
  const [editPortfolioPreview, setEditPortfolioPreview] = useState<string | null>(null);
  
  // Edit service file upload
  const [editServiceFile, setEditServiceFile] = useState<File | null>(null);
  const [editServicePreview, setEditServicePreview] = useState<string | null>(null);
  
  // Edit testimonial file upload
  const [editTestimonialFile, setEditTestimonialFile] = useState<File | null>(null);
  const [editTestimonialPreview, setEditTestimonialPreview] = useState<string | null>(null);
  
  // Edit client logo file upload
  const [editClientLogoFile, setEditClientLogoFile] = useState<File | null>(null);
  const [editClientLogoPreview, setEditClientLogoPreview] = useState<string | null>(null);
  
  // Featured Videos state
  interface FeaturedVideo {
    id: string;
    brandName: string;
    description: string;
    videoUrl: string;
    thumbnailUrl?: string | null;
    sortOrder?: number;
  }
  const [featuredVideos, setFeaturedVideos] = useState<FeaturedVideo[]>([]);
  const [featuredVideoForm, setFeaturedVideoForm] = useState({ brandName: "", description: "" });
  const [featuredVideoFile, setFeaturedVideoFile] = useState<File | null>(null);
  const [featuredVideoPreview, setFeaturedVideoPreview] = useState<string | null>(null);
  const [featuredThumbnailFile, setFeaturedThumbnailFile] = useState<File | null>(null);
  const [featuredThumbnailPreview, setFeaturedThumbnailPreview] = useState<string | null>(null);
  const [editingFeaturedVideo, setEditingFeaturedVideo] = useState<string | null>(null);
  const [editFeaturedVideoForm, setEditFeaturedVideoForm] = useState<Partial<FeaturedVideo>>({});

  // Site content editing
  const [editingContent, setEditingContent] = useState<Record<string, string>>({});

  // Drag and drop sensors for portfolio reordering
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Auth header helper - uses token from param or localStorage/sessionStorage as fallback
  const getAuthHeaders = (token?: string) => {
    const authToken = token || localStorage.getItem("lumina_admin_token") || sessionStorage.getItem("lumina_admin_token") || "";
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${authToken}`
    };
  };

  // Fetch wrapper with credentials for session cookies
  const authFetch = (url: string, options: RequestInit = {}) => {
    return fetch(url, {
      ...options,
      credentials: 'include',
      headers: {
        ...getAuthHeaders(),
        ...(options.headers || {}),
      },
    });
  };

  useEffect(() => {
    // Try localStorage first (more reliable on mobile), then sessionStorage as fallback
    const token = localStorage.getItem("lumina_admin_token") || sessionStorage.getItem("lumina_admin_token");
    if (token) {
      // Ensure token is in localStorage for mobile reliability
      try {
        localStorage.setItem("lumina_admin_token", token);
      } catch (e) {
        // Storage not available
      }
      setAuthToken(token);
      setIsAuthenticated(true);
      loadAll(token);
    }
  }, []);

  const handleDataUpdate = useCallback((entity: string, action: string, data?: any) => {
    const token = localStorage.getItem("lumina_admin_token") || sessionStorage.getItem("lumina_admin_token") || undefined;
    
    switch (entity) {
      case "portfolio":
        loadPortfolio();
        break;
      case "featured_portfolio":
        loadFeaturedItems();
        break;
      case "categories":
        loadCategories();
        break;
      case "services":
        loadServices();
        break;
      case "testimonials":
        loadTestimonials();
        break;
      case "clientLogos":
        loadClientLogos();
        break;
      case "messages":
        loadMessages(token);
        break;
      default:
        loadAll(token);
    }
  }, []);

  const { isConnected } = useWebSocket(isAuthenticated ? handleDataUpdate : undefined);

  useEffect(() => {
    if (!isAuthenticated) return;
    
    // Fast polling for messages (every 10 seconds) for reliable cross-device sync
    const messageInterval = setInterval(() => {
      const token = localStorage.getItem("lumina_admin_token") || sessionStorage.getItem("lumina_admin_token");
      if (token) {
        loadMessages(token);
      }
    }, 10000);
    
    // Slower polling for other data (every 60 seconds)
    const refreshInterval = setInterval(() => {
      const token = localStorage.getItem("lumina_admin_token") || sessionStorage.getItem("lumina_admin_token");
      loadAll(token || undefined);
    }, 60000);
    
    return () => {
      clearInterval(messageInterval);
      clearInterval(refreshInterval);
    };
  }, [isAuthenticated]);

  const loadAll = async (token?: string) => {
    await Promise.all([
      loadMessages(token),
      loadCategories(),
      loadPortfolio(),
      loadFeaturedItems(),
      loadFeaturedVideos(),
      loadServices(),
      loadTestimonials(),
      loadClientLogos(),
      loadWebsiteImages(),
      loadSiteContent()
    ]);
  };

  const loadMessages = async (token?: string) => {
    try {
      const headers: Record<string, string> = {
        ...getAuthHeaders(token),
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Pragma": "no-cache"
      };
      const hasAuth = headers.Authorization && headers.Authorization !== "Bearer " && headers.Authorization !== "Bearer undefined";
      
      if (!hasAuth) {
        return;
      }
      
      const cacheBuster = `?_=${Date.now()}`;
      const response = await fetch(`/api/contact-messages${cacheBuster}`, { 
        headers,
        cache: "no-store"
      });
      
      if (response.ok) {
        const data = await response.json();
        setMessages(data);
      } else if (response.status === 401) {
        // Clear invalid session and prompt re-login
        localStorage.removeItem("lumina_admin_token");
        sessionStorage.removeItem("lumina_admin_token");
        setIsAuthenticated(false);
        setAuthToken("");
        toast({ 
          title: "Session Expired", 
          description: "Please log in again to view messages",
          variant: "destructive"
        });
      }
    } catch (error) {
      // Network error - silent fail
    }
  };

  const loadCategories = async () => {
    try {
      const response = await fetch("/api/portfolio-categories");
      if (response.ok) setCategories(await response.json());
    } catch (error) {
      console.error("Failed to load categories:", error);
    }
  };

  const loadPortfolio = async () => {
    try {
      const response = await fetch("/api/portfolio");
      if (response.ok) setPortfolio(await response.json());
    } catch (error) {
      console.error("Failed to load portfolio:", error);
    }
  };

  const loadServices = async () => {
    try {
      const response = await fetch("/api/services");
      if (response.ok) setServices(await response.json());
    } catch (error) {
      console.error("Failed to load services:", error);
    }
  };

  const loadTestimonials = async () => {
    try {
      const response = await fetch("/api/testimonials");
      if (response.ok) setTestimonials(await response.json());
    } catch (error) {
      console.error("Failed to load testimonials:", error);
    }
  };

  const loadClientLogos = async () => {
    try {
      const response = await fetch("/api/client-logos");
      if (response.ok) setClientLogos(await response.json());
    } catch (error) {
      console.error("Failed to load client logos:", error);
    }
  };

  const loadWebsiteImages = async () => {
    try {
      const response = await fetch("/api/website-images");
      if (response.ok) setWebsiteImages(await response.json());
    } catch (error) {
      console.error("Failed to load website images:", error);
    }
  };

  const loadSiteContent = async () => {
    try {
      const response = await fetch("/api/site-content");
      if (response.ok) setSiteContent(await response.json());
    } catch (error) {
      console.error("Failed to load site content:", error);
    }
  };

  const loadFeaturedVideos = async () => {
    try {
      const response = await fetch("/api/featured-videos");
      if (response.ok) setFeaturedVideos(await response.json());
    } catch (error) {
      console.error("Failed to load featured videos:", error);
    }
  };

  const handleAddFeaturedVideo = async () => {
    if (!featuredVideoFile || !featuredVideoForm.brandName || !featuredVideoForm.description) return;
    
    setUploading(true);
    setUploadProgress(0);
    
    try {
      const videoUrl = await uploadFile(featuredVideoFile);
      if (!videoUrl) {
        toast({ title: "Upload failed", variant: "destructive" });
        setUploading(false);
        return;
      }
      
      let thumbnailUrl = null;
      if (featuredThumbnailFile) {
        thumbnailUrl = await uploadFile(featuredThumbnailFile);
      }
      
      const response = await fetch("/api/featured-videos", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          brandName: featuredVideoForm.brandName,
          description: featuredVideoForm.description,
          videoUrl,
          thumbnailUrl,
          sortOrder: featuredVideos.length
        })
      });
      
      if (response.ok) {
        toast({ title: "Video added successfully" });
        setFeaturedVideoForm({ brandName: "", description: "" });
        setFeaturedVideoFile(null);
        setFeaturedVideoPreview(null);
        setFeaturedThumbnailFile(null);
        setFeaturedThumbnailPreview(null);
        loadFeaturedVideos();
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error("Failed to add video:", errorData);
        toast({ title: "Failed to add video", description: errorData.error || "Unknown error", variant: "destructive" });
      }
    } catch (error) {
      console.error("Error adding video:", error);
      toast({ title: "Error adding video", variant: "destructive" });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleUpdateFeaturedVideo = async (id: string) => {
    try {
      const response = await fetch(`/api/featured-videos/${id}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          brandName: editFeaturedVideoForm.brandName,
          description: editFeaturedVideoForm.description
        })
      });
      
      if (response.ok) {
        toast({ title: "Video updated successfully" });
        setEditingFeaturedVideo(null);
        setEditFeaturedVideoForm({});
        loadFeaturedVideos();
      } else {
        toast({ title: "Failed to update video", variant: "destructive" });
      }
    } catch (error) {
      console.error("Error updating video:", error);
      toast({ title: "Error updating video", variant: "destructive" });
    }
  };

  const handleDeleteFeaturedVideo = async (id: string) => {
    try {
      const response = await fetch(`/api/featured-videos/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        toast({ title: "Video deleted successfully" });
        loadFeaturedVideos();
      } else {
        toast({ title: "Failed to delete video", variant: "destructive" });
      }
    } catch (error) {
      console.error("Error deleting video:", error);
      toast({ title: "Error deleting video", variant: "destructive" });
    }
  };

  const loadFeaturedItems = async () => {
    try {
      const response = await fetch("/api/portfolio/featured");
      if (response.ok) setFeaturedItems(await response.json());
    } catch (error) {
      console.error("Failed to load featured items:", error);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: 'include',
        body: JSON.stringify({ password })
      });
      
      if (response.ok) {
        const data = await response.json();
        
        // Try to save token to localStorage (more reliable on mobile) and sessionStorage as backup
        try {
          localStorage.setItem("lumina_admin_token", data.token);
          sessionStorage.setItem("lumina_admin_token", data.token);
          const savedToken = localStorage.getItem("lumina_admin_token");
          
          if (savedToken !== data.token) {
            toast({ 
              title: "Warning", 
              description: "Private browsing detected - some features may not work properly",
              variant: "destructive"
            });
          }
        } catch (storageError) {
          // Storage not available
        }
        
        setAuthToken(data.token);
        setIsAuthenticated(true);
        await loadAll(data.token);
        toast({ title: "Welcome!", description: "Successfully logged in" });
      } else {
        toast({ title: "Error", description: "Invalid password", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Login failed", variant: "destructive" });
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        credentials: 'include',
      });
    } catch (error) {
      console.error("Logout error:", error);
    }
    localStorage.removeItem("lumina_admin_token");
    sessionStorage.removeItem("lumina_admin_token");
    setAuthToken("");
    setIsAuthenticated(false);
    setPassword("");
  };

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_FILE_SIZE) return `File too large. Max ${MAX_FILE_SIZE / 1024 / 1024}MB.`;
    if (!ALLOWED_TYPES.includes(file.type)) return "Invalid file type.";
    return null;
  };

  const detectVideoUrl = (url: string): { type: 'youtube' | 'vimeo' | 'drive' | 'direct' | 'image' | 'invalid'; embedUrl: string | null; thumbnail: string | null } => {
    if (!url) return { type: 'invalid', embedUrl: null, thumbnail: null };
    
    const youtubeMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    if (youtubeMatch) {
      const videoId = youtubeMatch[1];
      return {
        type: 'youtube',
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
        thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
      };
    }
    
    const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeoMatch) {
      const videoId = vimeoMatch[1];
      return {
        type: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${videoId}`,
        thumbnail: null
      };
    }
    
    const driveMatch = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([a-zA-Z0-9_-]+)/);
    if (driveMatch) {
      const fileId = driveMatch[1];
      return {
        type: 'drive',
        embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
        thumbnail: `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`
      };
    }
    
    if (url.match(/\.(mp4|webm|mov|avi)(\?.*)?$/i)) {
      return { type: 'direct', embedUrl: url, thumbnail: null };
    }
    
    if (url.match(/\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i) || url.match(/^https?:\/\//)) {
      return { type: 'image', embedUrl: null, thumbnail: url };
    }
    
    return { type: 'invalid', embedUrl: null, thumbnail: null };
  };

  const isExternalVideoUrl = (url: string): boolean => {
    const { type } = detectVideoUrl(url);
    return type === 'youtube' || type === 'vimeo' || type === 'drive';
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const formatTime = (seconds: number): string => {
    if (seconds < 60) return `${Math.round(seconds)}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;
    return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
  };

  const uploadFileWithProgress = (file: File, uploadURL: string): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      uploadAbortRef.current = xhr;
      
      let startTime = Date.now();
      let lastLoaded = 0;
      let lastTime = startTime;
      
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(percent);
          
          const now = Date.now();
          const timeDiff = (now - lastTime) / 1000;
          if (timeDiff > 0.5) {
            const bytesDiff = event.loaded - lastLoaded;
            const speed = bytesDiff / timeDiff;
            setUploadSpeed(`${formatBytes(speed)}/s`);
            
            const remaining = event.total - event.loaded;
            const eta = remaining / speed;
            setUploadEta(formatTime(eta));
            
            lastLoaded = event.loaded;
            lastTime = now;
          }
        }
      });
      
      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(true);
        } else {
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      });
      
      xhr.addEventListener('error', () => reject(new Error('Network error during upload')));
      xhr.addEventListener('abort', () => reject(new Error('Upload cancelled')));
      
      xhr.open('PUT', uploadURL, true);
      xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
      xhr.send(file);
    });
  };

  const uploadFile = async (file: File, retries = 3): Promise<string | null> => {
    setUploading(true);
    setUploadProgress(0);
    setUploadSpeed("");
    setUploadEta("");
    
    try {
      const fileExtension = file.name.includes('.') ? '.' + file.name.split('.').pop() : '';
      const isLargeFile = file.size > 10 * 1024 * 1024;
      
      if (isLargeFile) {
        toast({ 
          title: "Uploading large file", 
          description: `${formatBytes(file.size)} - this may take a moment...` 
        });
      }
      
      const uploadUrlResponse = await fetch("/api/objects/upload", {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${authToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ fileExtension })
      });
      
      if (!uploadUrlResponse.ok) {
        const errorData = await uploadUrlResponse.json();
        if (errorData.useLocal) {
          const formData = new FormData();
          formData.append("file", file);
          const localResponse = await fetch("/api/upload", {
            method: "POST",
            headers: { "Authorization": `Bearer ${authToken}` },
            body: formData
          });
          setUploadProgress(100);
          if (localResponse.ok) {
            const data = await localResponse.json();
            return data.url;
          }
          throw new Error("Local upload failed");
        }
        throw new Error(errorData.error || "Failed to get upload URL");
      }
      
      const { uploadURL, objectPath } = await uploadUrlResponse.json();
      
      let lastError: Error | null = null;
      for (let attempt = 0; attempt < retries; attempt++) {
        try {
          if (attempt > 0) {
            const delay = Math.pow(2, attempt) * 1000;
            toast({ title: "Retrying upload...", description: `Attempt ${attempt + 1} of ${retries}` });
            await new Promise(r => setTimeout(r, delay));
            setUploadProgress(0);
          }
          
          await uploadFileWithProgress(file, uploadURL);
          
          setUploadProgress(100);
          setUploadSpeed("");
          setUploadEta("Finalizing...");
          
          const finalizeResponse = await fetch("/api/objects/finalize", {
            method: "PUT",
            headers: {
              "Authorization": `Bearer ${authToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ uploadURL })
          });
          
          if (!finalizeResponse.ok) {
            console.warn("Failed to finalize upload, using object path anyway");
          }
          
          return objectPath;
        } catch (err: any) {
          lastError = err;
          if (err.message === 'Upload cancelled') throw err;
        }
      }
      
      throw lastError || new Error("Upload failed after retries");
    } catch (error: any) {
      if (error.message !== 'Upload cancelled') {
        toast({ title: "Upload Error", description: error.message, variant: "destructive" });
      }
      return null;
    } finally {
      setUploading(false);
      setUploadProgress(0);
      setUploadSpeed("");
      setUploadEta("");
      uploadAbortRef.current = null;
    }
  };

  const cancelUpload = () => {
    if (uploadAbortRef.current) {
      uploadAbortRef.current.abort();
      toast({ title: "Upload cancelled" });
    }
  };

  // Helper to get main categories (no parentId)
  const mainCategories = categories.filter(c => !c.parentId);
  
  // Helper to get sub-categories for a main category
  const getSubCategories = (parentId: string) => categories.filter(c => c.parentId === parentId);

  // Category handlers
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name || !categoryForm.slug) {
      toast({ title: "Error", description: "Name and slug are required", variant: "destructive" });
      return;
    }
    
    try {
      setLoading(true);
      const payload: any = {
        name: categoryForm.name,
        slug: categoryForm.slug,
        description: categoryForm.description || undefined
      };
      if (categoryForm.parentId) {
        payload.parentId = categoryForm.parentId;
      }
      
      const response = await fetch("/api/portfolio-categories", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      
      if (response.ok) {
        await loadCategories();
        setCategoryForm({ name: "", slug: "", description: "", parentId: "" });
        toast({ title: "Success!", description: categoryForm.parentId ? "Sub-category added" : "Main category added" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to add category", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCategory = async (id: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/portfolio-categories/${id}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify(editCategoryForm)
      });
      
      if (response.ok) {
        await loadCategories();
        setEditingCategory(null);
        toast({ title: "Success!", description: "Category updated" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update category", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    try {
      await fetch(`/api/portfolio-categories/${id}`, { method: "DELETE", headers: getAuthHeaders() });
      await loadCategories();
      toast({ title: "Deleted", description: "Category removed" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete category", variant: "destructive" });
    }
  };

  // Portfolio handlers
  const handlePortfolioFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const error = validateFile(file);
      if (error) {
        toast({ title: "Error", description: error, variant: "destructive" });
        return;
      }
      setPortfolioFile(file);
      setPortfolioPreview(URL.createObjectURL(file));
    }
  };

  const clearPortfolioFile = () => {
    if (portfolioPreview) URL.revokeObjectURL(portfolioPreview);
    setPortfolioFile(null);
    setPortfolioPreview(null);
    if (portfolioInputRef.current) portfolioInputRef.current.value = "";
  };

  const handleAddPortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!portfolioForm.title || !portfolioForm.category) {
      toast({ title: "Error", description: "Title and category are required", variant: "destructive" });
      return;
    }
    
    let imageUrl = "";
    if (portfolioUseFile) {
      if (!portfolioFile) {
        toast({ title: "Error", description: "Please select an image file", variant: "destructive" });
        return;
      }
      const uploaded = await uploadFile(portfolioFile);
      if (!uploaded) return;
      imageUrl = uploaded;
    } else {
      if (!portfolioForm.imageUrl) {
        toast({ title: "Error", description: "Please enter an image URL", variant: "destructive" });
        return;
      }
      imageUrl = portfolioForm.imageUrl;
    }
    
    try {
      setLoading(true);
      const response = await fetch("/api/portfolio", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ 
          title: portfolioForm.title,
          category: portfolioForm.category,
          subCategoryId: portfolioForm.subCategoryId || undefined,
          client: portfolioForm.client,
          isVideo: portfolioForm.isVideo,
          image: imageUrl 
        })
      });
      
      if (response.ok) {
        await loadPortfolio();
        setPortfolioForm({ title: "", category: "", subCategoryId: "", client: "", isVideo: 0, imageUrl: "" });
        clearPortfolioFile();
        toast({ title: "Success!", description: "Portfolio item added" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to add item", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePortfolio = async (id: string) => {
    try {
      setLoading(true);
      let updates = { ...editPortfolioForm };
      
      if (editPortfolioFile) {
        const imageUrl = await uploadFile(editPortfolioFile);
        if (!imageUrl) return;
        updates.image = imageUrl;
      }
      
      const response = await fetch(`/api/portfolio/${id}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify(updates)
      });
      
      if (response.ok) {
        await loadPortfolio();
        setEditingPortfolio(null);
        setEditPortfolioFile(null);
        if (editPortfolioPreview) URL.revokeObjectURL(editPortfolioPreview);
        setEditPortfolioPreview(null);
        toast({ title: "Success!", description: "Portfolio item updated" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update item", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePortfolio = async (id: string) => {
    if (!confirm("Delete this portfolio item?")) return;
    try {
      await fetch(`/api/portfolio/${id}`, { method: "DELETE", headers: getAuthHeaders() });
      await loadPortfolio();
      toast({ title: "Deleted", description: "Portfolio item removed" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete item", variant: "destructive" });
    }
  };

  const handlePortfolioDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = portfolio.findIndex(item => item.id === active.id);
    const newIndex = portfolio.findIndex(item => item.id === over.id);
    
    if (oldIndex === -1 || newIndex === -1) return;

    const previousOrder = [...portfolio];
    const reordered = arrayMove(portfolio, oldIndex, newIndex);
    setPortfolio(reordered);

    const updates = reordered.map((item, index) => ({
      id: item.id,
      sortOrder: index
    }));

    try {
      const response = await fetch("/api/portfolio/reorder", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ items: updates })
      });
      
      if (response.ok) {
        toast({ title: "Reordered", description: "Portfolio order updated" });
      } else {
        setPortfolio(previousOrder);
        toast({ title: "Error", description: "Failed to save order", variant: "destructive" });
      }
    } catch (error) {
      setPortfolio(previousOrder);
      toast({ title: "Error", description: "Failed to save order", variant: "destructive" });
    }
  };

  // Featured portfolio handlers
  const handleAddFeaturedItem = async (portfolioItemId: string) => {
    if (featuredItems.length >= 4) {
      toast({ title: "Limit Reached", description: "Maximum 4 featured items allowed", variant: "destructive" });
      return;
    }
    if (featuredItems.some(f => f.portfolioItemId === portfolioItemId)) {
      toast({ title: "Already Featured", description: "This item is already featured", variant: "destructive" });
      return;
    }
    
    const newItems = [...featuredItems.map(f => ({ portfolioItemId: f.portfolioItemId, sortOrder: f.sortOrder })), { portfolioItemId, sortOrder: featuredItems.length }];
    await saveFeaturedItems(newItems);
  };

  const handleRemoveFeaturedItem = async (portfolioItemId: string) => {
    const newItems = featuredItems
      .filter(f => f.portfolioItemId !== portfolioItemId)
      .map((f, idx) => ({ portfolioItemId: f.portfolioItemId, sortOrder: idx }));
    await saveFeaturedItems(newItems);
  };

  const handleFeaturedDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = featuredItems.findIndex(item => item.portfolioItemId === active.id);
    const newIndex = featuredItems.findIndex(item => item.portfolioItemId === over.id);
    
    if (oldIndex === -1 || newIndex === -1) return;

    const previousOrder = [...featuredItems];
    const reordered = arrayMove(featuredItems, oldIndex, newIndex);
    setFeaturedItems(reordered);
    
    const updates = reordered.map((item, idx) => ({ portfolioItemId: item.portfolioItemId, sortOrder: idx }));
    
    try {
      const response = await fetch("/api/admin/portfolio/featured", {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ items: updates })
      });
      
      if (response.ok) {
        await loadFeaturedItems();
        toast({ title: "Reordered", description: "Featured items order updated" });
      } else {
        setFeaturedItems(previousOrder);
        toast({ title: "Error", description: "Failed to save order", variant: "destructive" });
      }
    } catch (error) {
      setFeaturedItems(previousOrder);
      toast({ title: "Error", description: "Failed to save order", variant: "destructive" });
    }
  };

  const saveFeaturedItems = async (items: { portfolioItemId: string; sortOrder: number }[]) => {
    try {
      const response = await fetch("/api/admin/portfolio/featured", {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ items })
      });
      
      if (response.ok) {
        await loadFeaturedItems();
        toast({ title: "Success", description: "Featured items updated" });
      } else {
        toast({ title: "Error", description: "Failed to update featured items", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update featured items", variant: "destructive" });
    }
  };

  // Service handlers
  const handleServiceFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const error = validateFile(file);
      if (error) {
        toast({ title: "Error", description: error, variant: "destructive" });
        return;
      }
      setServiceFile(file);
      setServicePreview(URL.createObjectURL(file));
    }
  };

  const clearServiceFile = () => {
    if (servicePreview) URL.revokeObjectURL(servicePreview);
    setServiceFile(null);
    setServicePreview(null);
    if (serviceInputRef.current) serviceInputRef.current.value = "";
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceForm.title || !serviceForm.description) {
      toast({ title: "Error", description: "Title and description are required", variant: "destructive" });
      return;
    }
    
    let imageUrl = serviceForm.imageUrl;
    if (serviceUseFile && serviceFile) {
      const uploaded = await uploadFile(serviceFile);
      if (!uploaded) return;
      imageUrl = uploaded;
    }
    
    try {
      setLoading(true);
      const features = serviceForm.features.split(",").map(f => f.trim()).filter(f => f);
      const response = await fetch("/api/services", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ 
          title: serviceForm.title,
          description: serviceForm.description,
          icon: serviceForm.icon,
          imageUrl,
          features,
          price: serviceForm.price
        })
      });
      
      if (response.ok) {
        await loadServices();
        setServiceForm({ title: "", description: "", icon: "", imageUrl: "", features: "", price: "" });
        clearServiceFile();
        toast({ title: "Success!", description: "Service added" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to add service", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateService = async (id: string) => {
    try {
      setLoading(true);
      let updates: any = { ...editServiceForm };
      
      if (editServiceFile) {
        const imageUrl = await uploadFile(editServiceFile);
        if (!imageUrl) return;
        updates.imageUrl = imageUrl;
      }
      
      if (updates.featuresText !== undefined) {
        updates.features = updates.featuresText.split(",").map((f: string) => f.trim()).filter((f: string) => f);
        delete updates.featuresText;
      }
      
      const response = await fetch(`/api/services/${id}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify(updates)
      });
      
      if (response.ok) {
        await loadServices();
        setEditingService(null);
        setEditServiceFile(null);
        if (editServicePreview) URL.revokeObjectURL(editServicePreview);
        setEditServicePreview(null);
        toast({ title: "Success!", description: "Service updated" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update service", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm("Delete this service?")) return;
    try {
      await fetch(`/api/services/${id}`, { method: "DELETE", headers: getAuthHeaders() });
      await loadServices();
      toast({ title: "Deleted", description: "Service removed" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete service", variant: "destructive" });
    }
  };

  // Testimonial handlers
  const handleTestimonialFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const error = validateFile(file);
      if (error) {
        toast({ title: "Error", description: error, variant: "destructive" });
        return;
      }
      setTestimonialFile(file);
      setTestimonialPreview(URL.createObjectURL(file));
    }
  };

  const clearTestimonialFile = () => {
    if (testimonialPreview) URL.revokeObjectURL(testimonialPreview);
    setTestimonialFile(null);
    setTestimonialPreview(null);
    if (testimonialInputRef.current) testimonialInputRef.current.value = "";
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testimonialForm.name || !testimonialForm.role || !testimonialForm.quote) {
      toast({ title: "Error", description: "Name, role, and quote are required", variant: "destructive" });
      return;
    }
    
    let avatarUrl = testimonialForm.avatarUrl;
    if (testimonialUseFile && testimonialFile) {
      const uploaded = await uploadFile(testimonialFile);
      if (!uploaded) return;
      avatarUrl = uploaded;
    }
    
    try {
      setLoading(true);
      const response = await fetch("/api/testimonials", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ ...testimonialForm, avatarUrl })
      });
      
      if (response.ok) {
        await loadTestimonials();
        setTestimonialForm({ name: "", role: "", company: "", quote: "", avatarUrl: "", rating: 5 });
        clearTestimonialFile();
        toast({ title: "Success!", description: "Testimonial added" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to add testimonial", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTestimonial = async (id: string) => {
    try {
      setLoading(true);
      let updates = { ...editTestimonialForm };
      
      if (editTestimonialFile) {
        const avatarUrl = await uploadFile(editTestimonialFile);
        if (!avatarUrl) return;
        updates.avatarUrl = avatarUrl;
      }
      
      const response = await fetch(`/api/testimonials/${id}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify(updates)
      });
      
      if (response.ok) {
        await loadTestimonials();
        setEditingTestimonial(null);
        setEditTestimonialFile(null);
        if (editTestimonialPreview) URL.revokeObjectURL(editTestimonialPreview);
        setEditTestimonialPreview(null);
        toast({ title: "Success!", description: "Testimonial updated" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update testimonial", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (!confirm("Delete this testimonial?")) return;
    try {
      await fetch(`/api/testimonials/${id}`, { method: "DELETE", headers: getAuthHeaders() });
      await loadTestimonials();
      toast({ title: "Deleted", description: "Testimonial removed" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete testimonial", variant: "destructive" });
    }
  };

  // Client Logo handlers
  const handleClientLogoFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const error = validateFile(file);
      if (error) {
        toast({ title: "Error", description: error, variant: "destructive" });
        return;
      }
      setClientLogoFile(file);
      const previewUrl = URL.createObjectURL(file);
      setClientLogoPreview(previewUrl);
    }
  };

  const clearClientLogoFile = () => {
    setClientLogoFile(null);
    if (clientLogoPreview) URL.revokeObjectURL(clientLogoPreview);
    setClientLogoPreview(null);
    if (clientLogoInputRef.current) clientLogoInputRef.current.value = "";
  };

  const handleAddClientLogo = async () => {
    if (!clientLogoForm.name) {
      toast({ title: "Error", description: "Client name is required", variant: "destructive" });
      return;
    }

    let logoUrl = clientLogoForm.logoUrl;
    
    if (clientLogoUseFile && clientLogoFile) {
      const uploadedUrl = await uploadFile(clientLogoFile);
      if (!uploadedUrl) return;
      logoUrl = uploadedUrl;
    }

    if (!logoUrl) {
      toast({ title: "Error", description: "Please provide a logo image", variant: "destructive" });
      return;
    }

    try {
      setLoading(true);
      const response = await fetch("/api/client-logos", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ ...clientLogoForm, logoUrl })
      });
      if (response.ok) {
        await loadClientLogos();
        setClientLogoForm({ name: "", logoUrl: "", websiteUrl: "" });
        clearClientLogoFile();
        toast({ title: "Success!", description: "Client logo added" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to add client logo", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateClientLogo = async (id: string) => {
    let logoUrl = editClientLogoForm.logoUrl;
    
    if (editClientLogoFile) {
      const uploadedUrl = await uploadFile(editClientLogoFile);
      if (!uploadedUrl) return;
      logoUrl = uploadedUrl;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/client-logos/${id}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ ...editClientLogoForm, logoUrl })
      });
      if (response.ok) {
        await loadClientLogos();
        setEditingClientLogo(null);
        setEditClientLogoFile(null);
        if (editClientLogoPreview) URL.revokeObjectURL(editClientLogoPreview);
        setEditClientLogoPreview(null);
        toast({ title: "Success!", description: "Client logo updated" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update client logo", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClientLogo = async (id: string) => {
    if (!confirm("Delete this client logo?")) return;
    try {
      await fetch(`/api/client-logos/${id}`, { method: "DELETE", headers: getAuthHeaders() });
      await loadClientLogos();
      toast({ title: "Deleted", description: "Client logo removed" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete client logo", variant: "destructive" });
    }
  };

  // Website image handlers
  const handleWebsiteImageFileSelect = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const error = validateFile(file);
      if (error) {
        toast({ title: "Error", description: error, variant: "destructive" });
        return;
      }
      setWebsiteImageFiles(prev => ({ ...prev, [id]: file }));
      setWebsiteImagePreviews(prev => ({ ...prev, [id]: URL.createObjectURL(file) }));
    }
  };

  const clearWebsiteImageFile = (id: string) => {
    if (websiteImagePreviews[id]) URL.revokeObjectURL(websiteImagePreviews[id]);
    setWebsiteImageFiles(prev => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    setWebsiteImagePreviews(prev => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const handleUpdateWebsiteImage = async (id: string) => {
    const useFile = websiteImageUseFile[id] !== false;
    const file = websiteImageFiles[id];
    const url = websiteImageUrls[id];
    
    if (useFile && !file) {
      toast({ title: "Error", description: "Please select an image file", variant: "destructive" });
      return;
    }
    if (!useFile && !url) {
      toast({ title: "Error", description: "Please enter an image URL", variant: "destructive" });
      return;
    }
    
    try {
      setLoading(true);
      let imageUrl = url;
      
      if (useFile && file) {
        const uploaded = await uploadFile(file);
        if (!uploaded) return;
        imageUrl = uploaded;
      }
      
      const response = await fetch(`/api/website-images/${id}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ url: imageUrl })
      });
      
      if (response.ok) {
        await loadWebsiteImages();
        clearWebsiteImageFile(id);
        setWebsiteImageUrls(prev => { const copy = {...prev}; delete copy[id]; return copy; });
        toast({ title: "Success!", description: "Image replaced successfully" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update image", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleResetWebsiteImage = async (id: string) => {
    try {
      const response = await fetch(`/api/website-images/${id}/reset`, { 
        method: "POST",
        headers: getAuthHeaders()
      });
      if (response.ok) {
        await loadWebsiteImages();
        toast({ title: "Reset", description: "Image restored to default" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to reset image", variant: "destructive" });
    }
  };

  // Site content handlers
  const handleContentEdit = (id: string, value: string) => {
    setEditingContent(prev => ({ ...prev, [id]: value }));
  };

  const handleSaveContent = async (id: string) => {
    const value = editingContent[id];
    if (value === undefined) return;
    
    try {
      setLoading(true);
      const response = await fetch(`/api/site-content/${id}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ value })
      });
      
      if (response.ok) {
        await loadSiteContent();
        setEditingContent(prev => {
          const copy = { ...prev };
          delete copy[id];
          return copy;
        });
        toast({ title: "Saved!", description: "Content updated successfully" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to save content", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  // Message handlers
  const handleDeleteMessage = async (id: string) => {
    try {
      const response = await fetch(`/api/contact-messages/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
      if (response.ok) {
        setMessages(messages.filter(m => m.id !== id));
        toast({ title: "Deleted", description: "Message removed" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete message", variant: "destructive" });
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0E27]">
          <Card className="w-full max-w-md bg-[#1a1f3a] border-[#2a2f4a]">
            <CardHeader>
              <CardTitle className="text-2xl text-center text-white">Admin Login</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <Input
                  type="password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-[#0A0E27] border-[#2a2f4a] text-white"
                  data-testid="input-admin-password"
                />
                <Button type="submit" className="w-full bg-[#00D9FF] hover:bg-[#00D9FF]/80 text-[#0A0E27]" data-testid="button-admin-login">
                  Login
                </Button>
              </form>
            </CardContent>
          </Card>
      </div>
    );
  }

  const contentBySection = siteContent.reduce((acc, item) => {
    if (!acc[item.section]) acc[item.section] = [];
    acc[item.section].push(item);
    return acc;
  }, {} as Record<string, SiteContent[]>);

  return (
    <div className="min-h-screen bg-[#0A0E27] py-8">
        {uploading && (
          <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center">
            <div className="bg-[#1a1f3a] rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl border border-[#2a2f4a]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold">Uploading File</h3>
                <Button 
                  onClick={cancelUpload} 
                  size="sm" 
                  variant="ghost" 
                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                >
                  <X className="w-4 h-4 mr-1" /> Cancel
                </Button>
              </div>
              
              <div className="space-y-3">
                <div className="w-full bg-[#0A0E27] rounded-full h-3 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-[#00D9FF] to-[#FF6B6B] h-full transition-all duration-300 ease-out"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-[#00D9FF] font-medium">{uploadProgress}%</span>
                  <div className="flex gap-4 text-gray-400">
                    {uploadSpeed && <span>{uploadSpeed}</span>}
                    {uploadEta && <span>ETA: {uploadEta}</span>}
                  </div>
                </div>
                
                {uploadProgress === 100 && uploadEta === "Finalizing..." && (
                  <div className="flex items-center justify-center gap-2 text-gray-400">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Finalizing upload...</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm" title={isConnected ? "Real-time sync active" : "Reconnecting..."}>
                {isConnected ? (
                  <>
                    <Wifi className="w-4 h-4 text-green-400" />
                    <span className="text-green-400">Live</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-4 h-4 text-yellow-400 animate-pulse" />
                    <span className="text-yellow-400">Syncing...</span>
                  </>
                )}
              </div>
              <Button onClick={handleLogout} variant="outline" className="border-red-500 text-red-500 hover:bg-red-500/10" data-testid="button-admin-logout">
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </Button>
            </div>
          </div>

          <Tabs defaultValue="content" className="space-y-6">
            <TabsList className="bg-[#1a1f3a] border-[#2a2f4a] flex-wrap h-auto p-2 gap-2">
              <TabsTrigger value="content" className="data-[state=active]:bg-[#00D9FF] data-[state=active]:text-[#0A0E27]">
                <FileText className="w-4 h-4 mr-2" /> Site Content
              </TabsTrigger>
              <TabsTrigger value="images" className="data-[state=active]:bg-[#00D9FF] data-[state=active]:text-[#0A0E27]">
                <ImageIcon className="w-4 h-4 mr-2" /> Website Images
              </TabsTrigger>
              <TabsTrigger value="categories" className="data-[state=active]:bg-[#00D9FF] data-[state=active]:text-[#0A0E27]">
                <Tag className="w-4 h-4 mr-2" /> Categories
              </TabsTrigger>
              <TabsTrigger value="portfolio" className="data-[state=active]:bg-[#00D9FF] data-[state=active]:text-[#0A0E27]">
                <Globe className="w-4 h-4 mr-2" /> Portfolio
              </TabsTrigger>
              <TabsTrigger value="featured" className="data-[state=active]:bg-[#00D9FF] data-[state=active]:text-[#0A0E27]">
                <Star className="w-4 h-4 mr-2" /> Featured
              </TabsTrigger>
              <TabsTrigger value="services" className="data-[state=active]:bg-[#00D9FF] data-[state=active]:text-[#0A0E27]">
                <Briefcase className="w-4 h-4 mr-2" /> Services
              </TabsTrigger>
              <TabsTrigger value="testimonials" className="data-[state=active]:bg-[#00D9FF] data-[state=active]:text-[#0A0E27]">
                <Star className="w-4 h-4 mr-2" /> Testimonials
              </TabsTrigger>
              <TabsTrigger value="clients" className="data-[state=active]:bg-[#00D9FF] data-[state=active]:text-[#0A0E27]">
                <Globe className="w-4 h-4 mr-2" /> Client Logos
              </TabsTrigger>
              <TabsTrigger value="messages" className="data-[state=active]:bg-[#00D9FF] data-[state=active]:text-[#0A0E27]">
                <Mail className="w-4 h-4 mr-2" /> Messages ({messages.length})
              </TabsTrigger>
              <TabsTrigger value="videos" className="data-[state=active]:bg-[#00D9FF] data-[state=active]:text-[#0A0E27]">
                <Globe className="w-4 h-4 mr-2" /> Featured Videos
              </TabsTrigger>
            </TabsList>

            {/* Site Content Tab */}
            <TabsContent value="content">
              <Card className="bg-[#1a1f3a] border-[#2a2f4a]">
                <CardHeader>
                  <CardTitle className="text-white">Edit Site Content</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {Object.entries(contentBySection).map(([section, items]) => (
                    <div key={section} className="space-y-4">
                      <h3 className="text-lg font-semibold text-[#00D9FF] capitalize border-b border-[#2a2f4a] pb-2">{section}</h3>
                      <div className="grid gap-4">
                        {items.map(item => (
                          <div key={item.id} className="bg-[#0A0E27] p-4 rounded-lg">
                            <div className="flex justify-between items-start gap-4">
                              <div className="flex-1">
                                <label className="text-sm text-gray-400 capitalize">{item.key.replace(/-/g, " ")}</label>
                                {item.type === "textarea" ? (
                                  <Textarea
                                    value={editingContent[item.id] ?? item.value}
                                    onChange={(e) => handleContentEdit(item.id, e.target.value)}
                                    className="mt-1 bg-[#1a1f3a] border-[#2a2f4a] text-white"
                                    rows={3}
                                    data-testid={`textarea-content-${item.id}`}
                                  />
                                ) : (
                                  <Input
                                    value={editingContent[item.id] ?? item.value}
                                    onChange={(e) => handleContentEdit(item.id, e.target.value)}
                                    className="mt-1 bg-[#1a1f3a] border-[#2a2f4a] text-white"
                                    data-testid={`input-content-${item.id}`}
                                  />
                                )}
                              </div>
                              {editingContent[item.id] !== undefined && editingContent[item.id] !== item.value && (
                                <Button
                                  onClick={() => handleSaveContent(item.id)}
                                  size="sm"
                                  className="bg-green-600 hover:bg-green-700"
                                  disabled={loading}
                                  data-testid={`button-save-content-${item.id}`}
                                >
                                  <Save className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Website Images Tab */}
            <TabsContent value="images">
              <Card className="bg-[#1a1f3a] border-[#2a2f4a]">
                <CardHeader>
                  <CardTitle className="text-white">Website Images</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-6">
                    {websiteImages.map(image => (
                      <div key={image.id} className="bg-[#0A0E27] p-4 rounded-lg">
                        <div className="flex flex-col md:flex-row gap-4">
                          <div className="w-full md:w-48 h-32 rounded overflow-hidden flex-shrink-0">
                            <img src={websiteImagePreviews[image.id] || image.currentUrl} alt={image.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1 space-y-2">
                            <h4 className="font-medium text-white">{image.name}</h4>
                            <p className="text-sm text-gray-400">{image.location} - {image.section}</p>
                            
                            <div className="flex gap-2 mb-2">
                              <Button size="sm" variant={websiteImageUseFile[image.id] !== false ? "default" : "outline"} onClick={() => setWebsiteImageUseFile(prev => ({ ...prev, [image.id]: true }))} className="text-xs">
                                Upload File
                              </Button>
                              <Button size="sm" variant={websiteImageUseFile[image.id] === false ? "default" : "outline"} onClick={() => setWebsiteImageUseFile(prev => ({ ...prev, [image.id]: false }))} className="text-xs">
                                Use URL
                              </Button>
                            </div>
                            
                            {websiteImageUseFile[image.id] !== false ? (
                              <div className="flex gap-2">
                                <Input type="file" accept="image/*" onChange={(e) => handleWebsiteImageFileSelect(image.id, e)} className="bg-[#1a1f3a] border-[#2a2f4a] text-white" />
                                {websiteImageFiles[image.id] && (
                                  <Button onClick={() => clearWebsiteImageFile(image.id)} size="sm" variant="outline"><X className="w-4 h-4" /></Button>
                                )}
                              </div>
                            ) : (
                              <Input
                                placeholder="Enter image URL"
                                value={websiteImageUrls[image.id] || ""}
                                onChange={(e) => setWebsiteImageUrls(prev => ({ ...prev, [image.id]: e.target.value }))}
                                className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                              />
                            )}
                            
                            <div className="flex gap-2">
                              <Button onClick={() => handleUpdateWebsiteImage(image.id)} size="sm" className="bg-[#00D9FF] hover:bg-[#00D9FF]/80 text-[#0A0E27]" disabled={loading || uploading}>
                                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4 mr-1" />} Replace
                              </Button>
                              {image.currentUrl !== image.defaultUrl && (
                                <Button onClick={() => handleResetWebsiteImage(image.id)} size="sm" variant="outline" className="border-yellow-500 text-yellow-500">
                                  <RotateCcw className="w-4 h-4 mr-1" /> Reset
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Categories Tab */}
            <TabsContent value="categories">
              <Card className="bg-[#1a1f3a] border-[#2a2f4a]">
                <CardHeader>
                  <CardTitle className="text-white">Portfolio Categories (Hierarchical)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <form onSubmit={handleAddCategory} className="bg-[#0A0E27] p-4 rounded-lg space-y-4">
                    <h3 className="text-lg font-medium text-white">Add New Category</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <Select value={categoryForm.parentId} onValueChange={(v) => setCategoryForm({ ...categoryForm, parentId: v === "none" ? "" : v })}>
                        <SelectTrigger className="bg-[#1a1f3a] border-[#2a2f4a] text-white" data-testid="select-category-parent">
                          <SelectValue placeholder="Main Category (or create new)" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">-- Create Main Category --</SelectItem>
                          {mainCategories.map(cat => (
                            <SelectItem key={cat.id} value={cat.id}>Under: {cat.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        placeholder="Category Name"
                        value={categoryForm.name}
                        onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                        className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                        data-testid="input-category-name"
                      />
                      <Input
                        placeholder="Slug (e.g., web-design)"
                        value={categoryForm.slug}
                        onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })}
                        className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                        data-testid="input-category-slug"
                      />
                      <Input
                        placeholder="Description (optional)"
                        value={categoryForm.description}
                        onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                        className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                        data-testid="input-category-description"
                      />
                    </div>
                    <Button type="submit" className="bg-[#00D9FF] hover:bg-[#00D9FF]/80 text-[#0A0E27]" disabled={loading} data-testid="button-add-category">
                      <Plus className="w-4 h-4 mr-2" /> {categoryForm.parentId ? "Add Sub-Category" : "Add Main Category"}
                    </Button>
                  </form>

                  {/* Hierarchical Tree View */}
                  <div className="space-y-2">
                    <h4 className="text-[#00D9FF] font-semibold border-b border-[#2a2f4a] pb-2 mb-4">
                      Portfolio Structure
                    </h4>
                    {mainCategories.length === 0 ? (
                      <p className="text-gray-400 text-center py-8">No categories yet. Use the form above to create your first main category.</p>
                    ) : (
                      <div className="space-y-1">
                        {mainCategories.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)).map((cat, catIndex) => (
                          <div key={cat.id} className="font-mono text-sm">
                            {/* Main Category Row */}
                            <div className="flex items-center group">
                              <span className="text-gray-500 select-none w-8">
                                {catIndex === mainCategories.length - 1 ? "└──" : "├──"}
                              </span>
                              {editingCategory === cat.id ? (
                                <div className="flex-1 flex items-center gap-2 bg-[#0A0E27] p-2 rounded">
                                  <Input
                                    value={editCategoryForm.name || ""}
                                    onChange={(e) => setEditCategoryForm({ ...editCategoryForm, name: e.target.value })}
                                    className="bg-[#1a1f3a] border-[#2a2f4a] text-white h-8 text-sm"
                                    placeholder="Name"
                                  />
                                  <Input
                                    value={editCategoryForm.slug || ""}
                                    onChange={(e) => setEditCategoryForm({ ...editCategoryForm, slug: e.target.value })}
                                    className="bg-[#1a1f3a] border-[#2a2f4a] text-white h-8 text-sm w-32"
                                    placeholder="Slug"
                                  />
                                  <Button onClick={() => handleUpdateCategory(cat.id)} size="sm" className="bg-green-600 hover:bg-green-700 h-8"><Check className="w-3 h-3" /></Button>
                                  <Button onClick={() => setEditingCategory(null)} size="sm" variant="outline" className="h-8"><X className="w-3 h-3" /></Button>
                                </div>
                              ) : (
                                <div className="flex-1 flex items-center justify-between py-1 px-2 rounded hover:bg-[#0A0E27]/50 transition-colors">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[#00D9FF] font-bold">{cat.name}</span>
                                    <span className="text-gray-500 text-xs">({cat.slug})</span>
                                    <span className="text-xs bg-[#7C3AED]/20 text-[#7C3AED] px-1.5 py-0.5 rounded">
                                      {getSubCategories(cat.id).length} sub
                                    </span>
                                  </div>
                                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button onClick={() => { setEditingCategory(cat.id); setEditCategoryForm(cat); }} size="sm" variant="ghost" className="h-6 w-6 p-0"><Pencil className="w-3 h-3" /></Button>
                                    <Button onClick={() => handleDeleteCategory(cat.id)} size="sm" variant="ghost" className="h-6 w-6 p-0 text-red-500 hover:text-red-400"><Trash2 className="w-3 h-3" /></Button>
                                  </div>
                                </div>
                              )}
                            </div>
                            
                            {/* Sub-Categories */}
                            {getSubCategories(cat.id).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)).map((subCat, subIndex, subArr) => (
                              <div key={subCat.id} className="flex items-center group">
                                <span className="text-gray-500 select-none w-8">
                                  {catIndex === mainCategories.length - 1 ? "    " : "│   "}
                                </span>
                                <span className="text-gray-500 select-none w-8">
                                  {subIndex === subArr.length - 1 ? "└──" : "├──"}
                                </span>
                                {editingCategory === subCat.id ? (
                                  <div className="flex-1 flex items-center gap-2 bg-[#0A0E27] p-2 rounded">
                                    <Input
                                      value={editCategoryForm.name || ""}
                                      onChange={(e) => setEditCategoryForm({ ...editCategoryForm, name: e.target.value })}
                                      className="bg-[#1a1f3a] border-[#2a2f4a] text-white h-8 text-sm"
                                      placeholder="Name"
                                    />
                                    <Input
                                      value={editCategoryForm.slug || ""}
                                      onChange={(e) => setEditCategoryForm({ ...editCategoryForm, slug: e.target.value })}
                                      className="bg-[#1a1f3a] border-[#2a2f4a] text-white h-8 text-sm w-32"
                                      placeholder="Slug"
                                    />
                                    <Button onClick={() => handleUpdateCategory(subCat.id)} size="sm" className="bg-green-600 hover:bg-green-700 h-8"><Check className="w-3 h-3" /></Button>
                                    <Button onClick={() => setEditingCategory(null)} size="sm" variant="outline" className="h-8"><X className="w-3 h-3" /></Button>
                                  </div>
                                ) : (
                                  <div className="flex-1 flex items-center justify-between py-1 px-2 rounded hover:bg-[#0A0E27]/50 transition-colors">
                                    <div className="flex items-center gap-2">
                                      <span className="text-[#7C3AED]">{subCat.name}</span>
                                      <span className="text-gray-500 text-xs">({subCat.slug})</span>
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <Button onClick={() => { setEditingCategory(subCat.id); setEditCategoryForm(subCat); }} size="sm" variant="ghost" className="h-6 w-6 p-0"><Pencil className="w-3 h-3" /></Button>
                                      <Button onClick={() => handleDeleteCategory(subCat.id)} size="sm" variant="ghost" className="h-6 w-6 p-0 text-red-500 hover:text-red-400"><Trash2 className="w-3 h-3" /></Button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Portfolio Tab */}
            <TabsContent value="portfolio">
              <Card className="bg-[#1a1f3a] border-[#2a2f4a]">
                <CardHeader>
                  <CardTitle className="text-white">Portfolio Items</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <form onSubmit={handleAddPortfolio} className="bg-[#0A0E27] p-4 rounded-lg space-y-4">
                    <h3 className="text-lg font-medium text-white">Add Portfolio Item</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <Input
                        placeholder="Title"
                        value={portfolioForm.title}
                        onChange={(e) => setPortfolioForm({ ...portfolioForm, title: e.target.value })}
                        className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                        data-testid="input-portfolio-title"
                      />
                      <Select value={portfolioForm.category} onValueChange={(v) => setPortfolioForm({ ...portfolioForm, category: v, subCategoryId: "" })}>
                        <SelectTrigger className="bg-[#1a1f3a] border-[#2a2f4a] text-white" data-testid="select-portfolio-category">
                          <SelectValue placeholder="Select Main Category" />
                        </SelectTrigger>
                        <SelectContent>
                          {mainCategories.map(cat => (
                            <SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Select 
                        value={portfolioForm.subCategoryId} 
                        onValueChange={(v) => setPortfolioForm({ ...portfolioForm, subCategoryId: v === "none" ? "" : v })}
                        disabled={!portfolioForm.category}
                      >
                        <SelectTrigger className="bg-[#1a1f3a] border-[#2a2f4a] text-white" data-testid="select-portfolio-subcategory">
                          <SelectValue placeholder={portfolioForm.category ? "Select Sub-Category (optional)" : "Select main category first"} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">-- No Sub-Category --</SelectItem>
                          {portfolioForm.category && getSubCategories(mainCategories.find(c => c.slug === portfolioForm.category)?.id || "").map(subCat => (
                            <SelectItem key={subCat.id} value={subCat.id}>{subCat.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        placeholder="Client (optional)"
                        value={portfolioForm.client}
                        onChange={(e) => setPortfolioForm({ ...portfolioForm, client: e.target.value })}
                        className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                        data-testid="input-portfolio-client"
                      />
                      <Select value={portfolioForm.isVideo.toString()} onValueChange={(v) => setPortfolioForm({ ...portfolioForm, isVideo: parseInt(v) })}>
                        <SelectTrigger className="bg-[#1a1f3a] border-[#2a2f4a] text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">Image</SelectItem>
                          <SelectItem value="1">Video</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="flex gap-2 mb-2">
                      <Button type="button" size="sm" variant={portfolioUseFile ? "default" : "outline"} onClick={() => setPortfolioUseFile(true)} className={portfolioUseFile ? "bg-[#00D9FF] text-[#0A0E27]" : ""}>
                        <Upload className="w-4 h-4 mr-1" /> Upload File
                      </Button>
                      <Button type="button" size="sm" variant={!portfolioUseFile ? "default" : "outline"} onClick={() => setPortfolioUseFile(false)} className={!portfolioUseFile ? "bg-[#00D9FF] text-[#0A0E27]" : ""}>
                        <Globe className="w-4 h-4 mr-1" /> Use URL
                      </Button>
                    </div>
                    
                    {portfolioUseFile ? (
                      <FileUploadBox
                        previewUrl={portfolioPreview}
                        onFileSelect={(file) => {
                          setPortfolioFile(file);
                          setPortfolioPreview(URL.createObjectURL(file));
                          const isVid = file.type.startsWith("video/");
                          setPortfolioForm({ ...portfolioForm, isVideo: isVid ? 1 : 0 });
                        }}
                        onClear={clearPortfolioFile}
                        allowVideo={true}
                        label="Upload"
                        disabled={loading || uploading}
                        testId="portfolio-upload"
                      />
                    ) : (
                      <div className="space-y-3">
                        <div className="relative">
                          <Input
                            placeholder="Paste image URL, YouTube, Vimeo, or Google Drive link"
                            value={portfolioForm.imageUrl}
                            onChange={(e) => {
                              const url = e.target.value;
                              const detected = detectVideoUrl(url);
                              const isVideoType = detected.type === 'youtube' || detected.type === 'vimeo' || detected.type === 'drive' || detected.type === 'direct';
                              setPortfolioForm({ ...portfolioForm, imageUrl: url, isVideo: isVideoType ? 1 : 0 });
                            }}
                            className="bg-[#1a1f3a] border-[#2a2f4a] text-white pr-24"
                          />
                          {portfolioForm.imageUrl && (() => {
                            const detected = detectVideoUrl(portfolioForm.imageUrl);
                            const badges: Record<string, { text: string; color: string }> = {
                              youtube: { text: 'YouTube', color: 'bg-red-500' },
                              vimeo: { text: 'Vimeo', color: 'bg-blue-500' },
                              drive: { text: 'Drive', color: 'bg-yellow-500' },
                              direct: { text: 'Video', color: 'bg-green-500' },
                              image: { text: 'Image', color: 'bg-purple-500' },
                              invalid: { text: 'URL', color: 'bg-gray-500' }
                            };
                            const badge = badges[detected.type] || badges.invalid;
                            return (
                              <span className={`absolute right-2 top-1/2 -translate-y-1/2 text-xs px-2 py-0.5 rounded ${badge.color} text-white`}>
                                {badge.text}
                              </span>
                            );
                          })()}
                        </div>
                        
                        {portfolioForm.imageUrl && (() => {
                          const detected = detectVideoUrl(portfolioForm.imageUrl);
                          if (detected.type === 'youtube' && detected.thumbnail) {
                            return (
                              <div className="relative aspect-video rounded-lg overflow-hidden bg-[#0A0E27]">
                                <img src={detected.thumbnail} alt="Video thumbnail" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                                  <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center">
                                    <div className="w-0 h-0 border-t-8 border-b-8 border-l-12 border-transparent border-l-white ml-1" />
                                  </div>
                                </div>
                                <span className="absolute bottom-2 left-2 text-xs bg-black/70 text-white px-2 py-1 rounded">
                                  YouTube video ready - no upload needed
                                </span>
                              </div>
                            );
                          }
                          if (detected.type === 'vimeo') {
                            return (
                              <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-3 text-sm text-blue-300 flex items-center gap-2">
                                <Globe className="w-4 h-4" />
                                Vimeo video detected - will embed directly
                              </div>
                            );
                          }
                          if (detected.type === 'drive' && detected.thumbnail) {
                            return (
                              <div className="relative aspect-video rounded-lg overflow-hidden bg-[#0A0E27]">
                                <img src={detected.thumbnail} alt="Video thumbnail" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                                <span className="absolute bottom-2 left-2 text-xs bg-black/70 text-white px-2 py-1 rounded">
                                  Google Drive video ready
                                </span>
                              </div>
                            );
                          }
                          if (!portfolioForm.imageUrl.match(/\.(mp4|webm|mov)$/i) && portfolioForm.imageUrl.match(/^https?:\/\//)) {
                            return (
                              <div className="relative aspect-video rounded-lg overflow-hidden bg-[#0A0E27]">
                                <img src={portfolioForm.imageUrl} alt="Preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }} />
                              </div>
                            );
                          }
                          return null;
                        })()}
                        
                        <p className="text-xs text-gray-500">
                          Tip: YouTube/Vimeo/Drive links load instantly. Direct upload for files up to 50MB.
                        </p>
                      </div>
                    )}
                    
                    <Button type="submit" className="bg-[#00D9FF] hover:bg-[#00D9FF]/80 text-[#0A0E27]" disabled={loading || uploading || categories.length === 0} data-testid="button-add-portfolio">
                      {uploading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Uploading...</> : <><Plus className="w-4 h-4 mr-2" /> Add Item</>}
                    </Button>
                    {categories.length === 0 && <p className="text-yellow-500 text-sm">Please create a category first.</p>}
                  </form>

                  <p className="text-sm text-gray-400 flex items-center gap-2 mb-4">
                    <GripVertical className="w-4 h-4" /> Drag items to reorder
                  </p>
                  <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handlePortfolioDragEnd}>
                    <SortableContext items={portfolio.map(p => p.id)} strategy={rectSortingStrategy}>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {portfolio.map(item => (
                          <SortablePortfolioCard
                            key={item.id}
                            item={item}
                            categories={categories}
                            isEditing={editingPortfolio === item.id}
                            editForm={editPortfolioForm}
                            editPreview={editPortfolioPreview}
                            onStartEdit={() => { setEditingPortfolio(item.id); setEditPortfolioForm(item); }}
                            onCancelEdit={() => { setEditingPortfolio(null); setEditPortfolioFile(null); if (editPortfolioPreview) URL.revokeObjectURL(editPortfolioPreview); setEditPortfolioPreview(null); }}
                            onSaveEdit={() => handleUpdatePortfolio(item.id)}
                            onDelete={() => handleDeletePortfolio(item.id)}
                            onEditFormChange={setEditPortfolioForm}
                            onFileSelect={(f) => { setEditPortfolioFile(f); setEditPortfolioPreview(URL.createObjectURL(f)); }}
                            onFileClear={() => { setEditPortfolioFile(null); if (editPortfolioPreview) URL.revokeObjectURL(editPortfolioPreview); setEditPortfolioPreview(null); }}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Featured Tab */}
            <TabsContent value="featured">
              <Card className="bg-[#1a1f3a] border-[#2a2f4a]">
                <CardHeader>
                  <CardTitle className="text-white">Featured Projects</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <p className="text-gray-400 text-sm">
                    Select up to 4 portfolio items to feature on the home page. Drag to reorder.
                  </p>

                  {featuredItems.length > 0 && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-white">Current Featured Items ({featuredItems.length}/4)</h3>
                      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleFeaturedDragEnd}>
                        <SortableContext items={featuredItems.map(f => f.portfolioItemId)} strategy={rectSortingStrategy}>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {featuredItems.map((featured, idx) => (
                              <SortableFeaturedCard
                                key={featured.portfolioItemId}
                                id={featured.portfolioItemId}
                                item={featured.portfolioItem}
                                onRemove={() => handleRemoveFeaturedItem(featured.portfolioItemId)}
                              />
                            ))}
                          </div>
                        </SortableContext>
                      </DndContext>
                    </div>
                  )}

                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-white">Add from Portfolio</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {portfolio.filter(p => !featuredItems.some(f => f.portfolioItemId === p.id)).map(item => (
                        <button 
                          key={item.id}
                          type="button"
                          className="relative group cursor-pointer rounded-lg overflow-hidden bg-[#0A0E27] border border-[#2a2f4a] hover:border-[#00D9FF] transition-colors text-left w-full"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleAddFeaturedItem(item.id);
                          }}
                          data-testid={`card-portfolio-add-featured-${item.id}`}
                        >
                          <div className="aspect-square">
                            {item.isVideo ? (
                              <video src={item.image} className="w-full h-full object-cover pointer-events-none" muted />
                            ) : (
                              <img src={item.image} alt={item.title} className="w-full h-full object-cover pointer-events-none" />
                            )}
                          </div>
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                            <Plus className="w-8 h-8 text-white" />
                          </div>
                          <div className="p-2 pointer-events-none">
                            <p className="text-white text-sm truncate">{item.title}</p>
                            <p className="text-gray-400 text-xs truncate">{item.category}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                    {portfolio.filter(p => !featuredItems.some(f => f.portfolioItemId === p.id)).length === 0 && (
                      <p className="text-gray-400 text-sm text-center py-8">
                        {portfolio.length === 0 ? "No portfolio items available. Add some in the Portfolio tab first." : "All portfolio items are already featured."}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Services Tab */}
            <TabsContent value="services">
              <Card className="bg-[#1a1f3a] border-[#2a2f4a]">
                <CardHeader>
                  <CardTitle className="text-white">Services</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <form onSubmit={handleAddService} className="bg-[#0A0E27] p-4 rounded-lg space-y-4">
                    <h3 className="text-lg font-medium text-white">Add New Service</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        placeholder="Service Title"
                        value={serviceForm.title}
                        onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                        className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                        data-testid="input-service-title"
                      />
                      <Input
                        placeholder="Icon (lucide icon name, e.g., Globe)"
                        value={serviceForm.icon}
                        onChange={(e) => setServiceForm({ ...serviceForm, icon: e.target.value })}
                        className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                      />
                      <Input
                        placeholder="Price (optional, e.g., From $500)"
                        value={serviceForm.price}
                        onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                        className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                      />
                      <Input
                        placeholder="Features (comma-separated)"
                        value={serviceForm.features}
                        onChange={(e) => setServiceForm({ ...serviceForm, features: e.target.value })}
                        className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                      />
                    </div>
                    <Textarea
                      placeholder="Service Description"
                      value={serviceForm.description}
                      onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                      className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                      rows={3}
                      data-testid="textarea-service-description"
                    />
                    
                    <div className="flex gap-2 mb-2">
                      <Button type="button" size="sm" variant={serviceUseFile ? "default" : "outline"} onClick={() => setServiceUseFile(true)} className={serviceUseFile ? "bg-[#00D9FF] text-[#0A0E27]" : ""}>
                        <Upload className="w-4 h-4 mr-1" /> Upload Image
                      </Button>
                      <Button type="button" size="sm" variant={!serviceUseFile ? "default" : "outline"} onClick={() => setServiceUseFile(false)} className={!serviceUseFile ? "bg-[#00D9FF] text-[#0A0E27]" : ""}>
                        <Globe className="w-4 h-4 mr-1" /> Use URL
                      </Button>
                    </div>
                    
                    {serviceUseFile ? (
                      <FileUploadBox
                        previewUrl={servicePreview}
                        onFileSelect={(file) => {
                          setServiceFile(file);
                          setServicePreview(URL.createObjectURL(file));
                        }}
                        onClear={clearServiceFile}
                        allowVideo={false}
                        label="Upload"
                        disabled={loading || uploading}
                        testId="service-upload"
                      />
                    ) : (
                      <Input
                        placeholder="Image URL (optional)"
                        value={serviceForm.imageUrl}
                        onChange={(e) => setServiceForm({ ...serviceForm, imageUrl: e.target.value })}
                        className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                      />
                    )}
                    
                    <Button type="submit" className="bg-[#00D9FF] hover:bg-[#00D9FF]/80 text-[#0A0E27]" disabled={loading || uploading} data-testid="button-add-service">
                      {uploading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Uploading...</> : <><Plus className="w-4 h-4 mr-2" /> Add Service</>}
                    </Button>
                  </form>

                  <div className="space-y-4">
                    {services.length === 0 ? (
                      <p className="text-gray-400 text-center py-8">No services yet. Add your first service above.</p>
                    ) : (
                      services.map(service => (
                        <div key={service.id} className="bg-[#0A0E27] p-4 rounded-lg">
                          {editingService === service.id ? (
                            <div className="space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Input value={editServiceForm.title || ""} onChange={(e) => setEditServiceForm({ ...editServiceForm, title: e.target.value })} className="bg-[#1a1f3a] border-[#2a2f4a] text-white" placeholder="Title" />
                                <Input value={editServiceForm.icon || ""} onChange={(e) => setEditServiceForm({ ...editServiceForm, icon: e.target.value })} className="bg-[#1a1f3a] border-[#2a2f4a] text-white" placeholder="Icon" />
                                <Input value={editServiceForm.price || ""} onChange={(e) => setEditServiceForm({ ...editServiceForm, price: e.target.value })} className="bg-[#1a1f3a] border-[#2a2f4a] text-white" placeholder="Price" />
                                <Input value={editServiceForm.featuresText ?? (service.features?.join(", ") || "")} onChange={(e) => setEditServiceForm({ ...editServiceForm, featuresText: e.target.value })} className="bg-[#1a1f3a] border-[#2a2f4a] text-white" placeholder="Features (comma-separated)" />
                              </div>
                              <Textarea value={editServiceForm.description || ""} onChange={(e) => setEditServiceForm({ ...editServiceForm, description: e.target.value })} className="bg-[#1a1f3a] border-[#2a2f4a] text-white" rows={3} />
                              <FileUploadBox
                                currentUrl={service.imageUrl}
                                previewUrl={editServicePreview}
                                onFileSelect={(f) => { setEditServiceFile(f); setEditServicePreview(URL.createObjectURL(f)); }}
                                onClear={() => { setEditServiceFile(null); if (editServicePreview) URL.revokeObjectURL(editServicePreview); setEditServicePreview(null); }}
                                compact={true}
                                testId={`edit-service-${service.id}`}
                              />
                              <div className="flex gap-2">
                                <Button onClick={() => handleUpdateService(service.id)} size="sm" className="bg-green-600 hover:bg-green-700"><Check className="w-4 h-4" /></Button>
                                <Button onClick={() => { setEditingService(null); setEditServiceFile(null); if (editServicePreview) URL.revokeObjectURL(editServicePreview); setEditServicePreview(null); }} size="sm" variant="outline"><X className="w-4 h-4" /></Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex justify-between items-start">
                              <div className="flex gap-4">
                                {service.imageUrl && (
                                  <img src={service.imageUrl} alt={service.title} className="w-24 h-24 object-cover rounded" />
                                )}
                                <div>
                                  <h4 className="font-medium text-white">{service.title}</h4>
                                  <p className="text-sm text-gray-400 mt-1">{service.description}</p>
                                  {service.features && service.features.length > 0 && (
                                    <p className="text-xs text-[#00D9FF] mt-1">{service.features.join(" • ")}</p>
                                  )}
                                  {service.price && <p className="text-sm text-[#FCD34D] mt-1">{service.price}</p>}
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button onClick={() => { setEditingService(service.id); setEditServiceForm(service); }} size="sm" variant="outline"><Pencil className="w-4 h-4" /></Button>
                                <Button onClick={() => handleDeleteService(service.id)} size="sm" variant="outline" className="text-red-500 border-red-500"><Trash2 className="w-4 h-4" /></Button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Testimonials Tab */}
            <TabsContent value="testimonials">
              <Card className="bg-[#1a1f3a] border-[#2a2f4a]">
                <CardHeader>
                  <CardTitle className="text-white">Testimonials</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <form onSubmit={handleAddTestimonial} className="bg-[#0A0E27] p-4 rounded-lg space-y-4">
                    <h3 className="text-lg font-medium text-white">Add New Testimonial</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        placeholder="Name"
                        value={testimonialForm.name}
                        onChange={(e) => setTestimonialForm({ ...testimonialForm, name: e.target.value })}
                        className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                        data-testid="input-testimonial-name"
                      />
                      <Input
                        placeholder="Role/Title"
                        value={testimonialForm.role}
                        onChange={(e) => setTestimonialForm({ ...testimonialForm, role: e.target.value })}
                        className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                        data-testid="input-testimonial-role"
                      />
                      <Input
                        placeholder="Company (optional)"
                        value={testimonialForm.company}
                        onChange={(e) => setTestimonialForm({ ...testimonialForm, company: e.target.value })}
                        className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                      />
                      <Select value={testimonialForm.rating.toString()} onValueChange={(v) => setTestimonialForm({ ...testimonialForm, rating: parseInt(v) })}>
                        <SelectTrigger className="bg-[#1a1f3a] border-[#2a2f4a] text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[5, 4, 3, 2, 1].map(r => (
                            <SelectItem key={r} value={r.toString()}>{r} Star{r !== 1 && "s"}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Textarea
                      placeholder="Testimonial Quote"
                      value={testimonialForm.quote}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, quote: e.target.value })}
                      className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                      rows={3}
                      data-testid="textarea-testimonial-quote"
                    />
                    
                    <div className="flex gap-2 mb-2">
                      <Button type="button" size="sm" variant={testimonialUseFile ? "default" : "outline"} onClick={() => setTestimonialUseFile(true)} className={testimonialUseFile ? "bg-[#00D9FF] text-[#0A0E27]" : ""}>
                        <Upload className="w-4 h-4 mr-1" /> Upload Avatar
                      </Button>
                      <Button type="button" size="sm" variant={!testimonialUseFile ? "default" : "outline"} onClick={() => setTestimonialUseFile(false)} className={!testimonialUseFile ? "bg-[#00D9FF] text-[#0A0E27]" : ""}>
                        <Globe className="w-4 h-4 mr-1" /> Use URL
                      </Button>
                    </div>
                    
                    {testimonialUseFile ? (
                      <FileUploadBox
                        previewUrl={testimonialPreview}
                        onFileSelect={(file) => {
                          setTestimonialFile(file);
                          setTestimonialPreview(URL.createObjectURL(file));
                        }}
                        onClear={clearTestimonialFile}
                        allowVideo={false}
                        label="Upload"
                        disabled={loading || uploading}
                        testId="testimonial-upload"
                      />
                    ) : (
                      <Input
                        placeholder="Avatar URL (optional)"
                        value={testimonialForm.avatarUrl}
                        onChange={(e) => setTestimonialForm({ ...testimonialForm, avatarUrl: e.target.value })}
                        className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                      />
                    )}
                    
                    <Button type="submit" className="bg-[#00D9FF] hover:bg-[#00D9FF]/80 text-[#0A0E27]" disabled={loading || uploading} data-testid="button-add-testimonial">
                      {uploading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Uploading...</> : <><Plus className="w-4 h-4 mr-2" /> Add Testimonial</>}
                    </Button>
                  </form>

                  <div className="space-y-4">
                    {testimonials.length === 0 ? (
                      <p className="text-gray-400 text-center py-8">No testimonials yet. Add your first testimonial above.</p>
                    ) : (
                      testimonials.map(testimonial => (
                        <div key={testimonial.id} className="bg-[#0A0E27] p-4 rounded-lg">
                          {editingTestimonial === testimonial.id ? (
                            <div className="space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Input value={editTestimonialForm.name || ""} onChange={(e) => setEditTestimonialForm({ ...editTestimonialForm, name: e.target.value })} className="bg-[#1a1f3a] border-[#2a2f4a] text-white" placeholder="Name" />
                                <Input value={editTestimonialForm.role || ""} onChange={(e) => setEditTestimonialForm({ ...editTestimonialForm, role: e.target.value })} className="bg-[#1a1f3a] border-[#2a2f4a] text-white" placeholder="Role" />
                                <Input value={editTestimonialForm.company || ""} onChange={(e) => setEditTestimonialForm({ ...editTestimonialForm, company: e.target.value })} className="bg-[#1a1f3a] border-[#2a2f4a] text-white" placeholder="Company" />
                                <Select value={(editTestimonialForm.rating || 5).toString()} onValueChange={(v) => setEditTestimonialForm({ ...editTestimonialForm, rating: parseInt(v) })}>
                                  <SelectTrigger className="bg-[#1a1f3a] border-[#2a2f4a] text-white">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {[5, 4, 3, 2, 1].map(r => (
                                      <SelectItem key={r} value={r.toString()}>{r} Star{r !== 1 && "s"}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <Textarea value={editTestimonialForm.quote || ""} onChange={(e) => setEditTestimonialForm({ ...editTestimonialForm, quote: e.target.value })} className="bg-[#1a1f3a] border-[#2a2f4a] text-white" rows={3} />
                              <FileUploadBox
                                currentUrl={testimonial.avatarUrl}
                                previewUrl={editTestimonialPreview}
                                onFileSelect={(f) => { setEditTestimonialFile(f); setEditTestimonialPreview(URL.createObjectURL(f)); }}
                                onClear={() => { setEditTestimonialFile(null); if (editTestimonialPreview) URL.revokeObjectURL(editTestimonialPreview); setEditTestimonialPreview(null); }}
                                compact={true}
                                testId={`edit-testimonial-${testimonial.id}`}
                              />
                              <div className="flex gap-2">
                                <Button onClick={() => handleUpdateTestimonial(testimonial.id)} size="sm" className="bg-green-600 hover:bg-green-700"><Check className="w-4 h-4" /></Button>
                                <Button onClick={() => { setEditingTestimonial(null); setEditTestimonialFile(null); if (editTestimonialPreview) URL.revokeObjectURL(editTestimonialPreview); setEditTestimonialPreview(null); }} size="sm" variant="outline"><X className="w-4 h-4" /></Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex justify-between items-start">
                              <div className="flex gap-4">
                                {testimonial.avatarUrl ? (
                                  <img src={testimonial.avatarUrl} alt={testimonial.name} className="w-12 h-12 object-cover rounded-full" />
                                ) : (
                                  <div className="w-12 h-12 bg-[#7C3AED] rounded-full flex items-center justify-center text-white font-bold">
                                    {testimonial.name.charAt(0)}
                                  </div>
                                )}
                                <div>
                                  <h4 className="font-medium text-white">{testimonial.name}</h4>
                                  <p className="text-sm text-gray-400">{testimonial.role} {testimonial.company && `at ${testimonial.company}`}</p>
                                  <p className="text-sm text-gray-300 mt-2 italic">"{testimonial.quote}"</p>
                                  <div className="flex gap-1 mt-1">
                                    {Array.from({ length: testimonial.rating || 5 }).map((_, i) => (
                                      <Star key={i} className="w-4 h-4 fill-[#FCD34D] text-[#FCD34D]" />
                                    ))}
                                  </div>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button onClick={() => { setEditingTestimonial(testimonial.id); setEditTestimonialForm(testimonial); }} size="sm" variant="outline"><Pencil className="w-4 h-4" /></Button>
                                <Button onClick={() => handleDeleteTestimonial(testimonial.id)} size="sm" variant="outline" className="text-red-500 border-red-500"><Trash2 className="w-4 h-4" /></Button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Client Logos Tab */}
            <TabsContent value="clients">
              <Card className="bg-[#1a1f3a] border-[#2a2f4a]">
                <CardHeader>
                  <CardTitle className="text-white">Client Logos</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Add Client Logo Form */}
                  <div className="bg-[#0A0E27] p-4 rounded-lg space-y-4">
                    <h3 className="font-semibold text-[#00D9FF]">Add New Client Logo</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        placeholder="Client Name"
                        value={clientLogoForm.name}
                        onChange={(e) => setClientLogoForm({ ...clientLogoForm, name: e.target.value })}
                        className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                        data-testid="input-client-logo-name"
                      />
                      <Input
                        placeholder="Website URL (optional)"
                        value={clientLogoForm.websiteUrl}
                        onChange={(e) => setClientLogoForm({ ...clientLogoForm, websiteUrl: e.target.value })}
                        className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                        data-testid="input-client-logo-website"
                      />
                    </div>
                    
                    <div className="flex gap-2 mb-2">
                      <Button
                        type="button"
                        variant={clientLogoUseFile ? "default" : "outline"}
                        size="sm"
                        onClick={() => setClientLogoUseFile(true)}
                        className={clientLogoUseFile ? "bg-[#00D9FF] text-[#0A0E27]" : ""}
                      >
                        <Upload className="w-4 h-4 mr-1" /> Upload File
                      </Button>
                      <Button
                        type="button"
                        variant={!clientLogoUseFile ? "default" : "outline"}
                        size="sm"
                        onClick={() => setClientLogoUseFile(false)}
                        className={!clientLogoUseFile ? "bg-[#00D9FF] text-[#0A0E27]" : ""}
                      >
                        <Globe className="w-4 h-4 mr-1" /> Enter URL
                      </Button>
                    </div>
                    
                    {clientLogoUseFile ? (
                      <FileUploadBox
                        previewUrl={clientLogoPreview}
                        onFileSelect={(file) => {
                          setClientLogoFile(file);
                          setClientLogoPreview(URL.createObjectURL(file));
                        }}
                        onClear={clearClientLogoFile}
                        allowVideo={false}
                        label="Choose Logo"
                        disabled={loading}
                        testId="client-logo-upload"
                      />
                    ) : (
                      <div className="space-y-2">
                        <Input
                          placeholder="Logo URL"
                          value={clientLogoForm.logoUrl}
                          onChange={(e) => setClientLogoForm({ ...clientLogoForm, logoUrl: e.target.value })}
                          className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                        />
                        {clientLogoForm.logoUrl && (
                          <img src={clientLogoForm.logoUrl} alt="Preview" className="w-24 h-24 object-contain rounded bg-white/10" />
                        )}
                      </div>
                    )}
                    
                    <Button 
                      onClick={handleAddClientLogo} 
                      disabled={loading}
                      className="bg-[#00D9FF] hover:bg-[#00D9FF]/80 text-[#0A0E27]"
                      data-testid="button-add-client-logo"
                    >
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                      Add Client Logo
                    </Button>
                  </div>

                  {/* Client Logos List */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-white">Current Client Logos ({clientLogos.length})</h3>
                    {clientLogos.length === 0 ? (
                      <div className="text-center py-8 text-gray-400">
                        <Globe className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>No client logos yet. Add your first client!</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {clientLogos.map((logo) => (
                          <div 
                            key={logo.id} 
                            className="bg-[#0A0E27] p-4 rounded-lg border border-[#2a2f4a] hover:border-[#00D9FF]/50 transition-colors"
                            data-testid={`client-logo-${logo.id}`}
                          >
                            {editingClientLogo === logo.id ? (
                              <div className="space-y-2">
                                <Input
                                  value={editClientLogoForm.name || ""}
                                  onChange={(e) => setEditClientLogoForm({ ...editClientLogoForm, name: e.target.value })}
                                  className="bg-[#1a1f3a] border-[#2a2f4a] text-white text-sm"
                                  placeholder="Name"
                                />
                                <Input
                                  value={editClientLogoForm.websiteUrl || ""}
                                  onChange={(e) => setEditClientLogoForm({ ...editClientLogoForm, websiteUrl: e.target.value })}
                                  className="bg-[#1a1f3a] border-[#2a2f4a] text-white text-sm"
                                  placeholder="Website URL"
                                />
                                <Input
                                  value={editClientLogoForm.logoUrl || ""}
                                  onChange={(e) => setEditClientLogoForm({ ...editClientLogoForm, logoUrl: e.target.value })}
                                  className="bg-[#1a1f3a] border-[#2a2f4a] text-white text-sm"
                                  placeholder="Logo URL"
                                />
                                <div className="flex gap-1">
                                  <Button onClick={() => handleUpdateClientLogo(logo.id)} size="sm" className="flex-1 bg-green-600 hover:bg-green-700">
                                    <Check className="w-3 h-3" />
                                  </Button>
                                  <Button onClick={() => setEditingClientLogo(null)} size="sm" variant="outline" className="flex-1">
                                    <X className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className="aspect-square bg-white/10 rounded flex items-center justify-center mb-2 overflow-hidden">
                                  <img 
                                    src={logo.logoUrl} 
                                    alt={logo.name} 
                                    className="w-full h-full object-contain p-2"
                                  />
                                </div>
                                <p className="text-white text-sm font-medium truncate text-center">{logo.name}</p>
                                <div className="flex gap-1 mt-2">
                                  <Button 
                                    onClick={() => { setEditingClientLogo(logo.id); setEditClientLogoForm(logo); }} 
                                    size="sm" 
                                    variant="outline" 
                                    className="flex-1 text-xs"
                                  >
                                    <Pencil className="w-3 h-3" />
                                  </Button>
                                  <Button 
                                    onClick={() => handleDeleteClientLogo(logo.id)} 
                                    size="sm" 
                                    variant="outline" 
                                    className="flex-1 text-red-500 border-red-500 text-xs"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Messages Tab */}
            <TabsContent value="messages">
              <Card className="bg-[#1a1f3a] border-[#2a2f4a]">
                <CardHeader>
                  <CardTitle className="text-white flex items-center justify-between">
                    <span>Contact Messages</span>
                    <span className="text-sm font-normal text-[#00D9FF]">({messages.length} total)</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {messages.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-400 mb-4">No messages loaded.</p>
                      <Button 
                        onClick={() => {
                          const token = localStorage.getItem("lumina_admin_token") || sessionStorage.getItem("lumina_admin_token");
                          if (token) {
                            loadMessages(token);
                            toast({ title: "Refreshing messages..." });
                          } else {
                            toast({ title: "Not logged in", description: "Please log in to view messages", variant: "destructive" });
                          }
                        }}
                        variant="outline"
                        size="sm"
                      >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Reload Messages
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {messages.map(msg => (
                        <div key={msg.id} className="bg-[#0A0E27] p-4 rounded-lg">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-medium text-white">{msg.name}</h4>
                              <p className="text-sm text-[#00D9FF]">{msg.email}</p>
                              <p className="text-sm text-gray-400">{msg.subject}</p>
                              <p className="text-gray-300 mt-2">{msg.message}</p>
                              <p className="text-xs text-gray-500 mt-2">{format(new Date(msg.createdAt), "PPpp")}</p>
                            </div>
                            <Button onClick={() => handleDeleteMessage(msg.id)} size="sm" variant="outline" className="text-red-500 border-red-500">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Featured Videos Tab */}
            <TabsContent value="videos">
              <Card className="bg-[#1a1f3a] border-[#2a2f4a]">
                <CardHeader>
                  <CardTitle className="text-white flex items-center justify-between">
                    <span>Featured Videos</span>
                    <span className="text-sm font-normal text-[#00D9FF]">({featuredVideos.length} total)</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-[#0A0E27] p-6 rounded-lg">
                    <h3 className="text-lg font-semibold text-[#00D9FF] mb-4">Add New Video</h3>
                    <div className="grid gap-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                          placeholder="Brand Name"
                          value={featuredVideoForm.brandName}
                          onChange={(e) => setFeaturedVideoForm({ ...featuredVideoForm, brandName: e.target.value })}
                          className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                          data-testid="input-video-brand"
                        />
                        <Input
                          placeholder="Short Description"
                          value={featuredVideoForm.description}
                          onChange={(e) => setFeaturedVideoForm({ ...featuredVideoForm, description: e.target.value })}
                          className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                          data-testid="input-video-description"
                        />
                      </div>
                      <FileUploadBox
                        currentUrl=""
                        previewUrl={featuredVideoPreview}
                        onFileSelect={(file) => {
                          setFeaturedVideoFile(file);
                          setFeaturedVideoPreview(URL.createObjectURL(file));
                        }}
                        onClear={() => {
                          setFeaturedVideoFile(null);
                          setFeaturedVideoPreview(null);
                        }}
                        allowVideo={true}
                        testId="upload-featured-video"
                      />
                      <FileUploadBox
                        currentUrl=""
                        previewUrl={featuredThumbnailPreview}
                        onFileSelect={(file) => {
                          setFeaturedThumbnailFile(file);
                          setFeaturedThumbnailPreview(URL.createObjectURL(file));
                        }}
                        onClear={() => {
                          setFeaturedThumbnailFile(null);
                          setFeaturedThumbnailPreview(null);
                        }}
                        allowVideo={false}
                        testId="upload-featured-thumbnail"
                        label="Upload Thumbnail (optional)"
                      />
                      <Button
                        onClick={handleAddFeaturedVideo}
                        disabled={loading || uploading || !featuredVideoForm.brandName || !featuredVideoForm.description || !featuredVideoFile}
                        className="bg-[#00D9FF] hover:bg-[#00C4E6] text-[#0A0E27] font-medium"
                        data-testid="button-add-video"
                      >
                        {uploading ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Uploading... {uploadProgress}%
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Video
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-[#00D9FF] mb-4">Current Videos</h3>
                    {featuredVideos.length === 0 ? (
                      <p className="text-gray-400 text-center py-8">No featured videos yet. Add your first video above.</p>
                    ) : (
                      <div className="grid gap-4">
                        {featuredVideos.map((video) => (
                          <div key={video.id} className="bg-[#0A0E27] p-4 rounded-lg flex items-center gap-4" data-testid={`video-item-${video.id}`}>
                            <div className="w-32 h-20 flex-shrink-0 rounded overflow-hidden bg-gray-800">
                              <video src={video.videoUrl} className="w-full h-full object-cover" muted />
                            </div>
                            <div className="flex-1 min-w-0">
                              {editingFeaturedVideo === video.id ? (
                                <div className="space-y-2">
                                  <Input
                                    value={editFeaturedVideoForm.brandName || ""}
                                    onChange={(e) => setEditFeaturedVideoForm({ ...editFeaturedVideoForm, brandName: e.target.value })}
                                    className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                                    placeholder="Brand Name"
                                  />
                                  <Input
                                    value={editFeaturedVideoForm.description || ""}
                                    onChange={(e) => setEditFeaturedVideoForm({ ...editFeaturedVideoForm, description: e.target.value })}
                                    className="bg-[#1a1f3a] border-[#2a2f4a] text-white"
                                    placeholder="Description"
                                  />
                                  <div className="flex gap-2">
                                    <Button onClick={() => handleUpdateFeaturedVideo(video.id)} size="sm" className="bg-green-600 hover:bg-green-700">
                                      <Check className="w-4 h-4" />
                                    </Button>
                                    <Button onClick={() => { setEditingFeaturedVideo(null); setEditFeaturedVideoForm({}); }} size="sm" variant="outline">
                                      <X className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <h4 className="font-medium text-white truncate">{video.brandName}</h4>
                                  <p className="text-sm text-gray-400 truncate">{video.description}</p>
                                </>
                              )}
                            </div>
                            {editingFeaturedVideo !== video.id && (
                              <div className="flex gap-2 flex-shrink-0">
                                <Button
                                  onClick={() => { setEditingFeaturedVideo(video.id); setEditFeaturedVideoForm(video); }}
                                  size="sm"
                                  variant="outline"
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                  onClick={() => handleDeleteFeaturedVideo(video.id)}
                                  size="sm"
                                  variant="outline"
                                  className="text-red-500 border-red-500"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
    </div>
  );
}
