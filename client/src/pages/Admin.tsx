import { useState, useEffect, useRef } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Mail, Plus, LogOut, Loader2, Upload, Pencil, RotateCcw, Globe, FolderOpen, X, Check, ImageIcon, FileText, Save, Eye } from "lucide-react";
import { format } from "date-fns";

interface Message {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
}

interface PortfolioItem {
  id: string;
  title: string;
  category: "web" | "graphic" | "video";
  image: string;
  client?: string;
  isVideo: number;
  createdAt?: string;
}

interface Asset {
  id: string;
  name: string;
  type: string;
  url: string;
  mimeType?: string;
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

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp", "video/mp4", "video/webm"];

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authToken, setAuthToken] = useState("");
  const [password, setPassword] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [websiteImages, setWebsiteImages] = useState<WebsiteImage[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContent[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  
  // Portfolio form
  const [portfolioForm, setPortfolioForm] = useState({
    title: "",
    category: "web" as "web" | "graphic" | "video",
    client: "",
    isVideo: 0,
    imageUrl: ""
  });
  const [portfolioUseFile, setPortfolioUseFile] = useState(true);
  const [editingPortfolio, setEditingPortfolio] = useState<string | null>(null);
  const [editPortfolioForm, setEditPortfolioForm] = useState<Partial<PortfolioItem>>({});

  // Asset form with URL option
  const [assetForm, setAssetForm] = useState({ name: "", type: "portfolio", url: "" });
  const [assetUseFile, setAssetUseFile] = useState(true);
  
  // Website image URL input per image
  const [websiteImageUrls, setWebsiteImageUrls] = useState<Record<string, string>>({});
  const [websiteImageUseFile, setWebsiteImageUseFile] = useState<Record<string, boolean>>({});
  
  // File upload states
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Portfolio file upload
  const [portfolioFile, setPortfolioFile] = useState<File | null>(null);
  const [portfolioPreview, setPortfolioPreview] = useState<string | null>(null);
  const portfolioInputRef = useRef<HTMLInputElement>(null);
  
  // Website image file upload (per image)
  const [websiteImageFiles, setWebsiteImageFiles] = useState<Record<string, File>>({});
  const [websiteImagePreviews, setWebsiteImagePreviews] = useState<Record<string, string>>({});
  
  // Asset file upload
  const [assetFile, setAssetFile] = useState<File | null>(null);
  const [assetPreview, setAssetPreview] = useState<string | null>(null);
  const assetInputRef = useRef<HTMLInputElement>(null);
  
  // Edit portfolio file upload
  const [editPortfolioFile, setEditPortfolioFile] = useState<File | null>(null);
  const [editPortfolioPreview, setEditPortfolioPreview] = useState<string | null>(null);

  // Site content editing
  const [editingContent, setEditingContent] = useState<Record<string, string>>({});

  // Auth header helper
  const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    "Authorization": `Bearer ${authToken}`
  });

  useEffect(() => {
    const token = sessionStorage.getItem("lumina_admin_token");
    if (token) {
      setAuthToken(token);
      setIsAuthenticated(true);
      loadAll();
    }
  }, []);

  const loadAll = async () => {
    await Promise.all([
      loadMessages(),
      loadPortfolio(),
      loadAssets(),
      loadWebsiteImages(),
      loadSiteContent()
    ]);
  };

  const loadMessages = () => {
    const stored = localStorage.getItem("lumina_messages");
    if (stored) {
      setMessages(JSON.parse(stored));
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

  const loadAssets = async () => {
    try {
      const response = await fetch("/api/assets");
      if (response.ok) setAssets(await response.json());
    } catch (error) {
      console.error("Failed to load assets:", error);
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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      
      if (response.ok) {
        const data = await response.json();
        sessionStorage.setItem("lumina_admin_token", data.token);
        setAuthToken(data.token);
        setIsAuthenticated(true);
        loadAll();
        toast({ title: "Welcome!", description: "Successfully logged in" });
      } else {
        toast({ title: "Error", description: "Invalid password", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Login failed", variant: "destructive" });
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("lumina_admin_token");
    setAuthToken("");
    setIsAuthenticated(false);
    setPassword("");
  };

  // File validation
  const validateFile = (file: File): string | null => {
    if (file.size > MAX_FILE_SIZE) {
      return `File is too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024}MB.`;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return "Invalid file type. Allowed: JPEG, PNG, GIF, WebP, MP4, WebM";
    }
    return null;
  };

  // Generic file upload with auth
  const uploadFile = async (file: File): Promise<string | null> => {
    setUploading(true);
    setUploadProgress(0);
    
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 100);
      
      const response = await fetch("/api/upload", {
        method: "POST",
        headers: { "Authorization": `Bearer ${authToken}` },
        body: formData
      });
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      if (response.ok) {
        const data = await response.json();
        return data.url;
      } else {
        const error = await response.json();
        throw new Error(error.error || "Upload failed");
      }
    } catch (error: any) {
      toast({ title: "Upload Error", description: error.message, variant: "destructive" });
      return null;
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // Portfolio handlers
  const handlePortfolioFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const error = validateFile(file);
      if (error) {
        toast({ title: "Invalid File", description: error, variant: "destructive" });
        return;
      }
      setPortfolioFile(file);
      setPortfolioPreview(URL.createObjectURL(file));
    }
  };

  const clearPortfolioFile = () => {
    setPortfolioFile(null);
    if (portfolioPreview) URL.revokeObjectURL(portfolioPreview);
    setPortfolioPreview(null);
    if (portfolioInputRef.current) portfolioInputRef.current.value = "";
  };

  const handleAddPortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!portfolioForm.title) {
      toast({ title: "Error", description: "Title is required", variant: "destructive" });
      return;
    }
    
    let imageUrl = "";
    if (portfolioUseFile) {
      if (!portfolioFile) {
        toast({ title: "Error", description: "Please select an image file", variant: "destructive" });
        return;
      }
    } else {
      if (!portfolioForm.imageUrl) {
        toast({ title: "Error", description: "Please enter an image URL", variant: "destructive" });
        return;
      }
    }
    
    try {
      setLoading(true);
      
      if (portfolioUseFile && portfolioFile) {
        const uploaded = await uploadFile(portfolioFile);
        if (!uploaded) return;
        imageUrl = uploaded;
      } else {
        imageUrl = portfolioForm.imageUrl;
      }
      
      const response = await fetch("/api/portfolio", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ 
          title: portfolioForm.title,
          category: portfolioForm.category,
          client: portfolioForm.client,
          isVideo: portfolioForm.isVideo,
          image: imageUrl 
        })
      });
      
      if (response.ok) {
        await loadPortfolio();
        setPortfolioForm({ title: "", category: "web", client: "", isVideo: 0, imageUrl: "" });
        clearPortfolioFile();
        toast({ title: "Success!", description: "Portfolio item added" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to add item", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const startEditPortfolio = (item: PortfolioItem) => {
    setEditingPortfolio(item.id);
    setEditPortfolioForm({ ...item });
    setEditPortfolioFile(null);
    setEditPortfolioPreview(null);
  };

  const handleEditPortfolioFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const error = validateFile(file);
      if (error) {
        toast({ title: "Invalid File", description: error, variant: "destructive" });
        return;
      }
      setEditPortfolioFile(file);
      setEditPortfolioPreview(URL.createObjectURL(file));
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
    if (!confirm("Are you sure you want to delete this item?")) return;
    try {
      await fetch(`/api/portfolio/${id}`, { 
        method: "DELETE",
        headers: getAuthHeaders()
      });
      await loadPortfolio();
      toast({ title: "Deleted", description: "Portfolio item removed" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete item", variant: "destructive" });
    }
  };

  // Website image handlers
  const handleWebsiteImageFileSelect = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const error = validateFile(file);
      if (error) {
        toast({ title: "Invalid File", description: error, variant: "destructive" });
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
    const useFile = websiteImageUseFile[id] !== false; // default to file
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

  // Asset handlers
  const handleAssetFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const error = validateFile(file);
      if (error) {
        toast({ title: "Invalid File", description: error, variant: "destructive" });
        return;
      }
      setAssetFile(file);
      setAssetPreview(URL.createObjectURL(file));
      if (!assetForm.name) {
        setAssetForm(prev => ({ ...prev, name: file.name.split('.')[0] }));
      }
    }
  };

  const clearAssetFile = () => {
    setAssetFile(null);
    if (assetPreview) URL.revokeObjectURL(assetPreview);
    setAssetPreview(null);
    if (assetInputRef.current) assetInputRef.current.value = "";
  };

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetForm.name) {
      toast({ title: "Error", description: "Name is required", variant: "destructive" });
      return;
    }
    
    if (assetUseFile && !assetFile) {
      toast({ title: "Error", description: "Please select a file to upload", variant: "destructive" });
      return;
    }
    if (!assetUseFile && !assetForm.url) {
      toast({ title: "Error", description: "Please enter a URL", variant: "destructive" });
      return;
    }
    
    try {
      setLoading(true);
      let url = assetForm.url;
      
      if (assetUseFile && assetFile) {
        const uploaded = await uploadFile(assetFile);
        if (!uploaded) return;
        url = uploaded;
      }
      
      const response = await fetch("/api/assets", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ name: assetForm.name, type: assetForm.type, url })
      });
      
      if (response.ok) {
        await loadAssets();
        setAssetForm({ name: "", type: "portfolio", url: "" });
        clearAssetFile();
        toast({ title: "Success!", description: "Asset added" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to add asset", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAsset = async (id: string) => {
    if (!confirm("Are you sure you want to delete this asset?")) return;
    try {
      await fetch(`/api/assets/${id}`, { 
        method: "DELETE",
        headers: getAuthHeaders()
      });
      await loadAssets();
      toast({ title: "Deleted", description: "Asset removed" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete asset", variant: "destructive" });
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
  const handleDeleteMessage = (id: number) => {
    const updated = messages.filter(m => m.id !== id);
    setMessages(updated);
    localStorage.setItem("lumina_messages", JSON.stringify(updated));
    toast({ title: "Deleted", description: "Message removed" });
  };

  // Group site content by section
  const contentBySection = siteContent.reduce((acc, item) => {
    if (!acc[item.section]) acc[item.section] = [];
    acc[item.section].push(item);
    return acc;
  }, {} as Record<string, SiteContent[]>);

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="min-h-[80vh] flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
          <Card className="w-full max-w-md bg-slate-50 shadow-2xl">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-2xl font-bold text-slate-900">Admin Login</CardTitle>
              <p className="text-slate-600 mt-2">Enter password to access the dashboard</p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <Input
                  type="password"
                  placeholder="Enter password..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="text-slate-900 bg-white border-2 border-slate-300 text-lg h-12"
                  data-testid="input-password"
                />
                <Button type="submit" className="w-full h-12 text-lg font-semibold" data-testid="button-login">
                  Login
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 py-8">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
              <p className="text-slate-600 mt-1">Full control over your website content</p>
            </div>
            <Button variant="outline" onClick={handleLogout} className="gap-2 text-slate-700 border-slate-400" data-testid="button-logout">
              <LogOut className="h-4 w-4" /> Logout
            </Button>
          </div>

          <Tabs defaultValue="content" className="space-y-6">
            <TabsList className="bg-white p-1 shadow-md rounded-xl flex-wrap">
              <TabsTrigger value="content" className="gap-2 text-slate-700 data-[state=active]:bg-emerald-500 data-[state=active]:text-white px-4">
                <FileText className="h-4 w-4" /> Site Content
              </TabsTrigger>
              <TabsTrigger value="website" className="gap-2 text-slate-700 data-[state=active]:bg-cyan-500 data-[state=active]:text-white px-4">
                <Globe className="h-4 w-4" /> Website Images
              </TabsTrigger>
              <TabsTrigger value="portfolio" className="gap-2 text-slate-700 data-[state=active]:bg-purple-500 data-[state=active]:text-white px-4">
                <FolderOpen className="h-4 w-4" /> Portfolio
              </TabsTrigger>
              <TabsTrigger value="assets" className="gap-2 text-slate-700 data-[state=active]:bg-amber-500 data-[state=active]:text-white px-4">
                <Upload className="h-4 w-4" /> Assets
              </TabsTrigger>
              <TabsTrigger value="messages" className="gap-2 text-slate-700 data-[state=active]:bg-rose-500 data-[state=active]:text-white px-4">
                <Mail className="h-4 w-4" /> Messages ({messages.length})
              </TabsTrigger>
            </TabsList>

            {/* Site Content Tab */}
            <TabsContent value="content" className="space-y-6">
              <Card className="bg-white shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Site Content Management
                  </CardTitle>
                  <p className="text-emerald-100 text-sm mt-1">Edit all text content across your website</p>
                </CardHeader>
                <CardContent className="p-6">
                  {Object.entries(contentBySection).length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>Loading site content...</p>
                    </div>
                  ) : (
                    <div className="space-y-8">
                      {Object.entries(contentBySection).map(([section, items]) => (
                        <div key={section} className="border-2 border-slate-200 rounded-xl p-6">
                          <h3 className="text-lg font-bold text-slate-900 capitalize mb-4 flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                            {section} Section
                          </h3>
                          <div className="space-y-4">
                            {items.map((item) => (
                              <div key={item.id} className="bg-slate-50 rounded-lg p-4">
                                <label className="block text-sm font-medium text-slate-700 mb-2 capitalize">
                                  {item.key.replace(/-/g, ' ')}
                                </label>
                                {item.type === "textarea" ? (
                                  <Textarea
                                    value={editingContent[item.id] ?? item.value}
                                    onChange={(e) => handleContentEdit(item.id, e.target.value)}
                                    className="text-slate-900 bg-white border-2 min-h-[100px]"
                                    data-testid={`textarea-${item.id}`}
                                  />
                                ) : (
                                  <Input
                                    value={editingContent[item.id] ?? item.value}
                                    onChange={(e) => handleContentEdit(item.id, e.target.value)}
                                    className="text-slate-900 bg-white border-2"
                                    data-testid={`input-${item.id}`}
                                  />
                                )}
                                {editingContent[item.id] !== undefined && editingContent[item.id] !== item.value && (
                                  <div className="flex gap-2 mt-2">
                                    <Button
                                      size="sm"
                                      onClick={() => handleSaveContent(item.id)}
                                      disabled={loading}
                                      className="bg-emerald-600 hover:bg-emerald-700"
                                      data-testid={`save-${item.id}`}
                                    >
                                      <Save className="h-3 w-3 mr-1" /> Save Changes
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => setEditingContent(prev => {
                                        const copy = { ...prev };
                                        delete copy[item.id];
                                        return copy;
                                      })}
                                    >
                                      Cancel
                                    </Button>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Website Images Tab */}
            <TabsContent value="website" className="space-y-6">
              <Card className="bg-white shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-cyan-500 to-cyan-600 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Website Images
                  </CardTitle>
                  <p className="text-cyan-100 text-sm mt-1">Replace or reset images used across your website</p>
                </CardHeader>
                <CardContent className="p-6">
                  {websiteImages.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      <ImageIcon className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>Loading website images...</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {websiteImages.map((img) => (
                        <div key={img.id} className="border-2 border-slate-200 rounded-xl overflow-hidden hover:border-cyan-300 transition-colors">
                          <div className="aspect-video relative bg-slate-100">
                            <img
                              src={websiteImagePreviews[img.id] || img.currentUrl}
                              alt={img.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "https://via.placeholder.com/400x300?text=Image+Not+Found";
                              }}
                            />
                            {img.currentUrl !== img.defaultUrl && (
                              <span className="absolute top-2 right-2 bg-amber-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                                Modified
                              </span>
                            )}
                            {websiteImagePreviews[img.id] && (
                              <span className="absolute top-2 left-2 bg-cyan-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                                New Preview
                              </span>
                            )}
                          </div>
                          <div className="p-4 bg-slate-50">
                            <h3 className="font-bold text-slate-900 text-lg">{img.name}</h3>
                            <p className="text-slate-600 text-sm mb-4">Used in: {img.location}</p>
                            
                            {/* Always visible file upload */}
                            <div className="space-y-3">
                              <div className="flex items-center gap-2">
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handleWebsiteImageFileSelect(img.id, e)}
                                  className="hidden"
                                  id={`file-${img.id}`}
                                  data-testid={`file-input-${img.id}`}
                                />
                                <label
                                  htmlFor={`file-${img.id}`}
                                  className="flex-1 flex items-center justify-center gap-2 h-10 px-4 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg cursor-pointer transition-colors font-medium"
                                >
                                  <Upload className="h-4 w-4" />
                                  {websiteImageFiles[img.id] ? "Change File" : "Upload from Device"}
                                </label>
                              </div>
                              
                              {websiteImageFiles[img.id] && (
                                <div className="flex items-center gap-2 p-2 bg-white rounded-lg border-2 border-cyan-200">
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-slate-900 truncate">{websiteImageFiles[img.id].name}</p>
                                    <p className="text-xs text-slate-500">{(websiteImageFiles[img.id].size / 1024 / 1024).toFixed(2)} MB</p>
                                  </div>
                                  <Button size="sm" variant="ghost" onClick={() => clearWebsiteImageFile(img.id)}>
                                    <X className="h-4 w-4" />
                                  </Button>
                                </div>
                              )}
                              
                              <div className="flex gap-2">
                                {websiteImageFiles[img.id] && (
                                  <Button
                                    onClick={() => handleUpdateWebsiteImage(img.id)}
                                    disabled={loading || uploading}
                                    className="flex-1 bg-cyan-600 hover:bg-cyan-700"
                                    data-testid={`save-image-${img.id}`}
                                  >
                                    {uploading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Check className="h-4 w-4 mr-1" />}
                                    Save New Image
                                  </Button>
                                )}
                                {img.currentUrl !== img.defaultUrl && (
                                  <Button
                                    variant="outline"
                                    onClick={() => handleResetWebsiteImage(img.id)}
                                    className="gap-1"
                                    data-testid={`reset-image-${img.id}`}
                                  >
                                    <RotateCcw className="h-4 w-4" /> Reset
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Portfolio Tab */}
            <TabsContent value="portfolio" className="space-y-6">
              {/* Add Portfolio Form */}
              <Card className="bg-white shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    Add New Portfolio Item
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleAddPortfolio} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Title *</label>
                        <Input
                          placeholder="Project title..."
                          value={portfolioForm.title}
                          onChange={(e) => setPortfolioForm(prev => ({ ...prev, title: e.target.value }))}
                          className="text-slate-900 bg-white border-2"
                          data-testid="input-portfolio-title"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Client</label>
                        <Input
                          placeholder="Client name..."
                          value={portfolioForm.client}
                          onChange={(e) => setPortfolioForm(prev => ({ ...prev, client: e.target.value }))}
                          className="text-slate-900 bg-white border-2"
                          data-testid="input-portfolio-client"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                        <Select
                          value={portfolioForm.category}
                          onValueChange={(v) => setPortfolioForm(prev => ({ ...prev, category: v as "web" | "graphic" | "video" }))}
                        >
                          <SelectTrigger className="bg-white border-2" data-testid="select-portfolio-category">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="web">Web Design</SelectItem>
                            <SelectItem value="graphic">Graphic Design</SelectItem>
                            <SelectItem value="video">Video Editing</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                        <Select
                          value={portfolioForm.isVideo.toString()}
                          onValueChange={(v) => setPortfolioForm(prev => ({ ...prev, isVideo: parseInt(v) }))}
                        >
                          <SelectTrigger className="bg-white border-2" data-testid="select-portfolio-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="0">Image</SelectItem>
                            <SelectItem value="1">Video</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    {/* File Upload - Always Visible */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Image/Video File *</label>
                      <div className="flex items-center gap-3">
                        <input
                          ref={portfolioInputRef}
                          type="file"
                          accept="image/*,video/mp4,video/webm"
                          onChange={handlePortfolioFileSelect}
                          className="hidden"
                          id="portfolio-file-input"
                          data-testid="input-portfolio-file"
                        />
                        <label
                          htmlFor="portfolio-file-input"
                          className="flex items-center justify-center gap-2 h-12 px-6 bg-purple-600 hover:bg-purple-700 text-white rounded-lg cursor-pointer transition-colors font-medium"
                        >
                          <Upload className="h-5 w-5" />
                          {portfolioFile ? "Change File" : "Upload from Device"}
                        </label>
                        <span className="text-sm text-slate-500">Max 50MB (JPEG, PNG, GIF, WebP, MP4, WebM)</span>
                      </div>
                      
                      {portfolioFile && (
                        <div className="mt-3 flex items-center gap-3 p-3 bg-purple-50 rounded-lg border-2 border-purple-200">
                          {portfolioPreview && (
                            <img src={portfolioPreview} alt="Preview" className="w-20 h-20 rounded-lg object-cover" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-900 truncate">{portfolioFile.name}</p>
                            <p className="text-sm text-slate-500">{(portfolioFile.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                          <Button type="button" size="sm" variant="ghost" onClick={clearPortfolioFile}>
                            <X className="h-5 w-5" />
                          </Button>
                        </div>
                      )}
                      
                      {uploading && (
                        <div className="mt-2 h-2 bg-purple-100 rounded-full overflow-hidden">
                          <div className="h-full bg-purple-600 transition-all" style={{ width: `${uploadProgress}%` }} />
                        </div>
                      )}
                    </div>
                    
                    <Button type="submit" disabled={loading || uploading || !portfolioFile} className="w-full bg-purple-600 hover:bg-purple-700 h-12" data-testid="button-add-portfolio">
                      {loading || uploading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Plus className="h-5 w-5 mr-2" />}
                      Add to Portfolio
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Portfolio Items List */}
              <Card className="bg-white shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="text-slate-900">Portfolio Items ({portfolio.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  {portfolio.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      <FolderOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No portfolio items yet. Add your first project above!</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {portfolio.map((item) => (
                        <div key={item.id} className="border-2 border-slate-200 rounded-xl overflow-hidden hover:border-purple-300 transition-colors">
                          <div className="aspect-video relative bg-slate-100">
                            <img
                              src={editingPortfolio === item.id && editPortfolioPreview ? editPortfolioPreview : item.image}
                              alt={item.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "https://via.placeholder.com/400x300?text=Image";
                              }}
                            />
                            <span className={`absolute top-2 right-2 text-white text-xs px-2 py-1 rounded-full font-medium ${
                              item.category === "web" ? "bg-cyan-500" : 
                              item.category === "graphic" ? "bg-purple-500" : "bg-amber-500"
                            }`}>
                              {item.category === "web" ? "Web" : item.category === "graphic" ? "Graphic" : "Video"}
                            </span>
                          </div>
                          <div className="p-4">
                            {editingPortfolio === item.id ? (
                              <div className="space-y-3">
                                <Input
                                  value={editPortfolioForm.title || ""}
                                  onChange={(e) => setEditPortfolioForm(prev => ({ ...prev, title: e.target.value }))}
                                  placeholder="Title"
                                  className="text-slate-900 bg-white border-2"
                                />
                                <Input
                                  value={editPortfolioForm.client || ""}
                                  onChange={(e) => setEditPortfolioForm(prev => ({ ...prev, client: e.target.value }))}
                                  placeholder="Client"
                                  className="text-slate-900 bg-white border-2"
                                />
                                
                                {/* Edit image upload */}
                                <div>
                                  <input
                                    type="file"
                                    accept="image/*,video/mp4,video/webm"
                                    onChange={handleEditPortfolioFileSelect}
                                    className="hidden"
                                    id={`edit-file-${item.id}`}
                                  />
                                  <label
                                    htmlFor={`edit-file-${item.id}`}
                                    className="flex items-center justify-center gap-2 h-10 w-full bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-lg cursor-pointer transition-colors font-medium"
                                  >
                                    <Upload className="h-4 w-4" />
                                    {editPortfolioFile ? "Change Image" : "Replace Image"}
                                  </label>
                                  {editPortfolioFile && (
                                    <p className="text-xs text-slate-600 mt-1 truncate">{editPortfolioFile.name}</p>
                                  )}
                                </div>
                                
                                <div className="flex gap-2">
                                  <Button size="sm" onClick={() => handleUpdatePortfolio(item.id)} disabled={loading} className="flex-1 bg-purple-600 hover:bg-purple-700">
                                    <Check className="h-4 w-4 mr-1" /> Save
                                  </Button>
                                  <Button size="sm" variant="outline" onClick={() => {
                                    setEditingPortfolio(null);
                                    setEditPortfolioFile(null);
                                    if (editPortfolioPreview) URL.revokeObjectURL(editPortfolioPreview);
                                    setEditPortfolioPreview(null);
                                  }}>
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <h3 className="font-bold text-slate-900">{item.title}</h3>
                                {item.client && <p className="text-sm text-slate-600">{item.client}</p>}
                                <div className="flex gap-2 mt-3">
                                  <Button size="sm" variant="outline" onClick={() => startEditPortfolio(item)} className="flex-1">
                                    <Pencil className="h-4 w-4 mr-1" /> Edit
                                  </Button>
                                  <Button size="sm" variant="destructive" onClick={() => handleDeletePortfolio(item.id)} data-testid={`delete-portfolio-${item.id}`}>
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Assets Tab */}
            <TabsContent value="assets" className="space-y-6">
              <Card className="bg-white shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    Upload New Asset
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleAddAsset} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Asset Name *</label>
                        <Input
                          placeholder="Asset name..."
                          value={assetForm.name}
                          onChange={(e) => setAssetForm(prev => ({ ...prev, name: e.target.value }))}
                          className="text-slate-900 bg-white border-2"
                          data-testid="input-asset-name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                        <Select
                          value={assetForm.type}
                          onValueChange={(v) => setAssetForm(prev => ({ ...prev, type: v }))}
                        >
                          <SelectTrigger className="bg-white border-2" data-testid="select-asset-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="portfolio">Portfolio</SelectItem>
                            <SelectItem value="hero">Hero</SelectItem>
                            <SelectItem value="service">Service</SelectItem>
                            <SelectItem value="about">About</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    {/* File Upload - Always Visible */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">File *</label>
                      <div className="flex items-center gap-3">
                        <input
                          ref={assetInputRef}
                          type="file"
                          accept="image/*,video/mp4,video/webm"
                          onChange={handleAssetFileSelect}
                          className="hidden"
                          id="asset-file-input"
                          data-testid="input-asset-file"
                        />
                        <label
                          htmlFor="asset-file-input"
                          className="flex items-center justify-center gap-2 h-12 px-6 bg-amber-600 hover:bg-amber-700 text-white rounded-lg cursor-pointer transition-colors font-medium"
                        >
                          <Upload className="h-5 w-5" />
                          {assetFile ? "Change File" : "Upload from Device"}
                        </label>
                        <span className="text-sm text-slate-500">Max 50MB</span>
                      </div>
                      
                      {assetFile && (
                        <div className="mt-3 flex items-center gap-3 p-3 bg-amber-50 rounded-lg border-2 border-amber-200">
                          {assetPreview && (
                            <img src={assetPreview} alt="Preview" className="w-20 h-20 rounded-lg object-cover" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-900 truncate">{assetFile.name}</p>
                            <p className="text-sm text-slate-500">{(assetFile.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                          <Button type="button" size="sm" variant="ghost" onClick={clearAssetFile}>
                            <X className="h-5 w-5" />
                          </Button>
                        </div>
                      )}
                      
                      {uploading && (
                        <div className="mt-2 h-2 bg-amber-100 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-600 transition-all" style={{ width: `${uploadProgress}%` }} />
                        </div>
                      )}
                    </div>
                    
                    <Button type="submit" disabled={loading || uploading || !assetFile} className="w-full bg-amber-600 hover:bg-amber-700 h-12" data-testid="button-add-asset">
                      {loading || uploading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Plus className="h-5 w-5 mr-2" />}
                      Upload Asset
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Assets List */}
              <Card className="bg-white shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="text-slate-900">Uploaded Assets ({assets.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  {assets.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      <Upload className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No assets uploaded yet.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {assets.map((asset) => (
                        <div key={asset.id} className="border-2 border-slate-200 rounded-xl overflow-hidden hover:border-amber-300 transition-colors">
                          <div className="aspect-video relative bg-slate-100">
                            <img
                              src={asset.url}
                              alt={asset.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "https://via.placeholder.com/400x300?text=Asset";
                              }}
                            />
                            <span className="absolute top-2 right-2 bg-amber-500 text-white text-xs px-2 py-1 rounded-full font-medium capitalize">
                              {asset.type}
                            </span>
                          </div>
                          <div className="p-4">
                            <h3 className="font-bold text-slate-900 truncate">{asset.name}</h3>
                            <p className="text-xs text-slate-500 truncate mt-1">{asset.url}</p>
                            <div className="flex gap-2 mt-3">
                              <Button size="sm" variant="outline" className="flex-1" onClick={() => {
                                navigator.clipboard.writeText(asset.url);
                                toast({ title: "Copied!", description: "URL copied to clipboard" });
                              }}>
                                <Eye className="h-4 w-4 mr-1" /> Copy URL
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => handleDeleteAsset(asset.id)} data-testid={`delete-asset-${asset.id}`}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Messages Tab */}
            <TabsContent value="messages" className="space-y-6">
              <Card className="bg-white shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-rose-500 to-rose-600 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5" />
                    Contact Messages
                  </CardTitle>
                  <p className="text-rose-100 text-sm mt-1">Messages received from the contact form</p>
                </CardHeader>
                <CardContent className="p-6">
                  {messages.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      <Mail className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No messages yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {messages.map((msg) => (
                        <div key={msg.id} className="border-2 border-slate-200 rounded-xl p-4 hover:border-rose-300 transition-colors">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h3 className="font-bold text-slate-900">{msg.name}</h3>
                              <p className="text-sm text-slate-600">{msg.email}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-slate-500">
                                {format(new Date(msg.date), "MMM d, yyyy")}
                              </span>
                              <Button size="sm" variant="destructive" onClick={() => handleDeleteMessage(msg.id)} data-testid={`delete-message-${msg.id}`}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <p className="font-medium text-slate-800 mb-1">{msg.subject}</p>
                          <p className="text-slate-600">{msg.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
