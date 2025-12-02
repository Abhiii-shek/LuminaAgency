import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Mail, Plus, LogOut, Loader2, Upload, Image, Pencil, RotateCcw, Globe, FolderOpen, X, Check, ImageIcon } from "lucide-react";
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

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [websiteImages, setWebsiteImages] = useState<WebsiteImage[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    title: "",
    category: "web" as "web" | "graphic" | "video",
    image: "",
    client: "",
    isVideo: 0
  });

  const [assetForm, setAssetForm] = useState({
    name: "",
    type: "portfolio",
    url: ""
  });

  const [editingPortfolio, setEditingPortfolio] = useState<string | null>(null);
  const [editingWebsiteImage, setEditingWebsiteImage] = useState<string | null>(null);
  const [newImageUrl, setNewImageUrl] = useState("");
  
  // File upload state
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [useFileUpload, setUseFileUpload] = useState(true);
  
  // Website image file upload state
  const [websiteImageFile, setWebsiteImageFile] = useState<File | null>(null);
  const [websiteImagePreview, setWebsiteImagePreview] = useState<string | null>(null);
  const [useWebsiteFileUpload, setUseWebsiteFileUpload] = useState(true);

  useEffect(() => {
    const auth = sessionStorage.getItem("lumina_admin_auth");
    if (auth === "true") {
      setIsAuthenticated(true);
      loadAll();
    }
  }, []);

  const loadAll = async () => {
    await Promise.all([
      loadMessages(),
      loadPortfolio(),
      loadAssets(),
      loadWebsiteImages()
    ]);
  };

  const loadMessages = () => {
    const stored = localStorage.getItem("lumina_messages");
    if (stored) {
      setMessages(JSON.parse(stored));
    } else {
      const dummyData = [
        { id: 1, name: "John Doe", email: "john@example.com", subject: "Website Redesign", message: "Looking to redesign my company website.", date: new Date(Date.now() - 86400000).toISOString() },
        { id: 2, name: "Alice Smith", email: "alice@studio.com", subject: "Logo Design", message: "We need a new logo for our startup.", date: new Date(Date.now() - 172800000).toISOString() }
      ];
      localStorage.setItem("lumina_messages", JSON.stringify(dummyData));
      setMessages(dummyData);
    }
  };

  const loadPortfolio = async () => {
    try {
      const response = await fetch("/api/portfolio");
      if (response.ok) {
        setPortfolio(await response.json());
      }
    } catch (error) {
      console.error("Failed to load portfolio:", error);
    }
  };

  const loadAssets = async () => {
    try {
      const response = await fetch("/api/assets");
      if (response.ok) {
        setAssets(await response.json());
      }
    } catch (error) {
      console.error("Failed to load assets:", error);
    }
  };

  const loadWebsiteImages = async () => {
    try {
      const response = await fetch("/api/website-images");
      if (response.ok) {
        setWebsiteImages(await response.json());
      }
    } catch (error) {
      console.error("Failed to load website images:", error);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "admin") {
      sessionStorage.setItem("lumina_admin_auth", "true");
      setIsAuthenticated(true);
      loadAll();
      toast({ title: "Welcome!", description: "Successfully logged in" });
    } else {
      toast({ title: "Error", description: "Invalid password", variant: "destructive" });
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("lumina_admin_auth");
    setIsAuthenticated(false);
    setPassword("");
  };

  const handleAddPortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if we have either a file or a URL
    if (!formData.title) {
      toast({ title: "Error", description: "Title is required", variant: "destructive" });
      return;
    }
    
    if (useFileUpload && !selectedFile) {
      toast({ title: "Error", description: "Please select a file to upload", variant: "destructive" });
      return;
    }
    
    if (!useFileUpload && !formData.image) {
      toast({ title: "Error", description: "Image URL is required", variant: "destructive" });
      return;
    }
    
    try {
      setLoading(true);
      
      let imageUrl = formData.image;
      
      // If using file upload, upload the file first
      if (useFileUpload && selectedFile) {
        const uploadedUrl = await uploadFile(selectedFile);
        if (!uploadedUrl) {
          return; // Upload failed, error toast already shown
        }
        imageUrl = uploadedUrl;
      }
      
      const response = await fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, image: imageUrl })
      });
      if (response.ok) {
        await loadPortfolio();
        setFormData({ title: "", category: "web", image: "", client: "", isVideo: 0 });
        clearFileSelection();
        toast({ title: "Success!", description: "Portfolio item added" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to add item", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePortfolio = async (id: string, updates: Partial<PortfolioItem>) => {
    try {
      const response = await fetch(`/api/portfolio/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (response.ok) {
        await loadPortfolio();
        setEditingPortfolio(null);
        toast({ title: "Success!", description: "Portfolio item updated" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update item", variant: "destructive" });
    }
  };

  const handleDeletePortfolio = async (id: string) => {
    try {
      await fetch(`/api/portfolio/${id}`, { method: "DELETE" });
      await loadPortfolio();
      toast({ title: "Deleted", description: "Portfolio item removed" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete item", variant: "destructive" });
    }
  };

  // File upload handler
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Create preview URL
      const preview = URL.createObjectURL(file);
      setPreviewUrl(preview);
    }
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    setUploading(true);
    setUploadProgress(0);
    
    try {
      const formDataFile = new FormData();
      formDataFile.append("file", file);
      
      // Simulate progress (since fetch doesn't support progress natively)
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 100);
      
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formDataFile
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

  const clearFileSelection = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  // Website image file handlers
  const handleWebsiteImageFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setWebsiteImageFile(file);
      const preview = URL.createObjectURL(file);
      setWebsiteImagePreview(preview);
    }
  };

  const clearWebsiteImageFile = () => {
    setWebsiteImageFile(null);
    if (websiteImagePreview) {
      URL.revokeObjectURL(websiteImagePreview);
      setWebsiteImagePreview(null);
    }
  };

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetForm.name || !assetForm.url) {
      toast({ title: "Error", description: "Name and URL are required", variant: "destructive" });
      return;
    }
    try {
      setLoading(true);
      const response = await fetch("/api/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(assetForm)
      });
      if (response.ok) {
        await loadAssets();
        setAssetForm({ name: "", type: "portfolio", url: "" });
        toast({ title: "Success!", description: "Asset added" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to add asset", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAsset = async (id: string) => {
    try {
      await fetch(`/api/assets/${id}`, { method: "DELETE" });
      await loadAssets();
      toast({ title: "Deleted", description: "Asset removed" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete asset", variant: "destructive" });
    }
  };

  const handleUpdateWebsiteImage = async (id: string) => {
    // Check if we have either a file or a URL
    if (useWebsiteFileUpload && !websiteImageFile) {
      toast({ title: "Error", description: "Please select a file to upload", variant: "destructive" });
      return;
    }
    if (!useWebsiteFileUpload && !newImageUrl.trim()) {
      toast({ title: "Error", description: "Please enter an image URL", variant: "destructive" });
      return;
    }
    
    try {
      let imageUrl = newImageUrl;
      
      // If using file upload, upload the file first
      if (useWebsiteFileUpload && websiteImageFile) {
        const uploadedUrl = await uploadFile(websiteImageFile);
        if (!uploadedUrl) {
          return; // Upload failed, error toast already shown
        }
        imageUrl = uploadedUrl;
      }
      
      const response = await fetch(`/api/website-images/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: imageUrl })
      });
      if (response.ok) {
        await loadWebsiteImages();
        setEditingWebsiteImage(null);
        setNewImageUrl("");
        clearWebsiteImageFile();
        toast({ title: "Success!", description: "Image replaced successfully" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update image", variant: "destructive" });
    }
  };

  const handleResetWebsiteImage = async (id: string) => {
    try {
      const response = await fetch(`/api/website-images/${id}/reset`, { method: "POST" });
      if (response.ok) {
        await loadWebsiteImages();
        toast({ title: "Reset", description: "Image restored to default" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to reset image", variant: "destructive" });
    }
  };

  const handleDeleteMessage = (id: number) => {
    const updated = messages.filter(m => m.id !== id);
    setMessages(updated);
    localStorage.setItem("lumina_messages", JSON.stringify(updated));
    toast({ title: "Deleted", description: "Message removed" });
  };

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
              <p className="text-slate-600 mt-1">Manage your website content</p>
            </div>
            <Button variant="outline" onClick={handleLogout} className="gap-2 text-slate-700 border-slate-400" data-testid="button-logout">
              <LogOut className="h-4 w-4" /> Logout
            </Button>
          </div>

          <Tabs defaultValue="website" className="space-y-6">
            <TabsList className="bg-white p-1 shadow-md rounded-xl">
              <TabsTrigger value="website" className="gap-2 text-slate-700 data-[state=active]:bg-cyan-500 data-[state=active]:text-white px-6">
                <Globe className="h-4 w-4" /> Website Images
              </TabsTrigger>
              <TabsTrigger value="portfolio" className="gap-2 text-slate-700 data-[state=active]:bg-purple-500 data-[state=active]:text-white px-6">
                <FolderOpen className="h-4 w-4" /> Portfolio
              </TabsTrigger>
              <TabsTrigger value="assets" className="gap-2 text-slate-700 data-[state=active]:bg-amber-500 data-[state=active]:text-white px-6">
                <Upload className="h-4 w-4" /> Assets
              </TabsTrigger>
              <TabsTrigger value="messages" className="gap-2 text-slate-700 data-[state=active]:bg-rose-500 data-[state=active]:text-white px-6">
                <Mail className="h-4 w-4" /> Messages ({messages.length})
              </TabsTrigger>
            </TabsList>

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
                              src={img.currentUrl}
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
                          </div>
                          <div className="p-4 bg-slate-50">
                            <h3 className="font-bold text-slate-900 text-lg">{img.name}</h3>
                            <p className="text-slate-600 text-sm mb-3">📍 Used in: {img.location}</p>
                            
                            {editingWebsiteImage === img.id ? (
                              <div className="space-y-3">
                                {/* Toggle between file upload and URL */}
                                <div className="flex gap-2 mb-2">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant={useWebsiteFileUpload ? "default" : "outline"}
                                    onClick={() => { setUseWebsiteFileUpload(true); setNewImageUrl(""); }}
                                    className={useWebsiteFileUpload ? "bg-cyan-600 hover:bg-cyan-700" : ""}
                                  >
                                    <Upload className="h-3 w-3 mr-1" /> Upload
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant={!useWebsiteFileUpload ? "default" : "outline"}
                                    onClick={() => { setUseWebsiteFileUpload(false); clearWebsiteImageFile(); }}
                                    className={!useWebsiteFileUpload ? "bg-cyan-600 hover:bg-cyan-700" : ""}
                                  >
                                    <Globe className="h-3 w-3 mr-1" /> URL
                                  </Button>
                                </div>
                                
                                {useWebsiteFileUpload ? (
                                  <div className="space-y-2">
                                    {!websiteImageFile ? (
                                      <label className="flex flex-col items-center justify-center h-20 border-2 border-cyan-200 border-dashed rounded-lg cursor-pointer hover:bg-cyan-50 transition-colors">
                                        <Upload className="h-6 w-6 text-cyan-400 mb-1" />
                                        <span className="text-xs text-slate-600">Click to select image</span>
                                        <input
                                          type="file"
                                          accept="image/*"
                                          onChange={handleWebsiteImageFileSelect}
                                          className="hidden"
                                        />
                                      </label>
                                    ) : (
                                      <div className="flex items-center gap-2 p-2 bg-white rounded-lg border-2 border-cyan-200">
                                        {websiteImagePreview && (
                                          <img src={websiteImagePreview} alt="Preview" className="w-12 h-12 rounded object-cover" />
                                        )}
                                        <div className="flex-1 min-w-0">
                                          <p className="text-xs font-semibold text-slate-900 truncate">{websiteImageFile.name}</p>
                                          <p className="text-xs text-slate-500">{(websiteImageFile.size / 1024 / 1024).toFixed(2)} MB</p>
                                        </div>
                                        <Button type="button" size="sm" variant="ghost" onClick={clearWebsiteImageFile}>
                                          <X className="h-3 w-3" />
                                        </Button>
                                      </div>
                                    )}
                                    {uploading && (
                                      <div className="h-1.5 bg-cyan-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-cyan-600 transition-all" style={{ width: `${uploadProgress}%` }} />
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <Input
                                    type="url"
                                    placeholder="Enter new image URL..."
                                    value={newImageUrl}
                                    onChange={(e) => setNewImageUrl(e.target.value)}
                                    className="text-slate-900 bg-white border-2 placeholder:text-slate-400"
                                  />
                                )}
                                
                                <div className="flex gap-2">
                                  <Button size="sm" onClick={() => handleUpdateWebsiteImage(img.id)} disabled={uploading} className="gap-1 bg-green-600 hover:bg-green-700">
                                    {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                                    {uploading ? "Uploading..." : "Save"}
                                  </Button>
                                  <Button size="sm" variant="outline" onClick={() => { setEditingWebsiteImage(null); setNewImageUrl(""); clearWebsiteImageFile(); }}>
                                    <X className="h-4 w-4" /> Cancel
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex gap-2">
                                <Button size="sm" onClick={() => { setEditingWebsiteImage(img.id); setNewImageUrl(img.currentUrl); setUseWebsiteFileUpload(true); }} className="gap-1 bg-cyan-600 hover:bg-cyan-700">
                                  <Upload className="h-4 w-4" /> Replace
                                </Button>
                                {img.currentUrl !== img.defaultUrl && (
                                  <Button size="sm" variant="outline" onClick={() => handleResetWebsiteImage(img.id)} className="gap-1 text-amber-600 border-amber-300 hover:bg-amber-50">
                                    <RotateCcw className="h-4 w-4" /> Reset to Default
                                  </Button>
                                )}
                              </div>
                            )}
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
              {/* Add Form */}
              <Card className="bg-white shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    Add New Portfolio Item
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleAddPortfolio} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm font-bold text-slate-900 block mb-2">📝 Title *</label>
                        <Input
                          placeholder="Project title..."
                          value={formData.title}
                          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                          className="text-slate-900 bg-white border-2 placeholder:text-slate-400"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-bold text-slate-900 block mb-2">📂 Category *</label>
                        <Select value={formData.category} onValueChange={(val: any) => setFormData({ ...formData, category: val })}>
                          <SelectTrigger className="border-2 text-slate-900">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="web">🌐 Web Development</SelectItem>
                            <SelectItem value="graphic">🎨 Graphic Design</SelectItem>
                            <SelectItem value="video">🎬 Video Editing</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="text-sm font-bold text-slate-900 block mb-2">👤 Client</label>
                        <Input
                          placeholder="Client name..."
                          value={formData.client}
                          onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                          className="text-slate-900 bg-white border-2 placeholder:text-slate-400"
                        />
                      </div>
                    </div>
                    
                    {/* Image Upload Section */}
                    <div className="border-2 border-dashed border-purple-300 rounded-xl p-4 bg-purple-50/50">
                      <div className="flex items-center justify-between mb-4">
                        <label className="text-sm font-bold text-slate-900">🖼️ Image/Video *</label>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant={useFileUpload ? "default" : "outline"}
                            onClick={() => { setUseFileUpload(true); setFormData({ ...formData, image: "" }); }}
                            className={useFileUpload ? "bg-purple-600 hover:bg-purple-700" : ""}
                          >
                            <Upload className="h-4 w-4 mr-1" /> Upload File
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant={!useFileUpload ? "default" : "outline"}
                            onClick={() => { setUseFileUpload(false); clearFileSelection(); }}
                            className={!useFileUpload ? "bg-purple-600 hover:bg-purple-700" : ""}
                          >
                            <Globe className="h-4 w-4 mr-1" /> Use URL
                          </Button>
                        </div>
                      </div>
                      
                      {useFileUpload ? (
                        <div className="space-y-3">
                          {!selectedFile ? (
                            <label className="flex flex-col items-center justify-center h-32 border-2 border-purple-200 border-dashed rounded-lg cursor-pointer hover:bg-purple-100/50 transition-colors">
                              <Upload className="h-8 w-8 text-purple-400 mb-2" />
                              <span className="text-sm text-slate-600">Click to select file from device</span>
                              <span className="text-xs text-slate-400 mt-1">Supports: JPEG, PNG, GIF, WebP, MP4, WebM (max 50MB)</span>
                              <input
                                type="file"
                                accept="image/*,video/*"
                                onChange={handleFileSelect}
                                className="hidden"
                              />
                            </label>
                          ) : (
                            <div className="flex items-center gap-4 p-3 bg-white rounded-lg border-2 border-purple-200">
                              {previewUrl && (
                                <div className="w-20 h-20 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                                  {selectedFile.type.startsWith("video/") ? (
                                    <video src={previewUrl} className="w-full h-full object-cover" />
                                  ) : (
                                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                  )}
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-slate-900 truncate">{selectedFile.name}</p>
                                <p className="text-sm text-slate-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                              </div>
                              <Button type="button" size="sm" variant="outline" onClick={clearFileSelection}>
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                          
                          {uploading && (
                            <div className="space-y-2">
                              <div className="h-2 bg-purple-100 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-purple-600 transition-all duration-300"
                                  style={{ width: `${uploadProgress}%` }}
                                />
                              </div>
                              <p className="text-sm text-purple-600 text-center">Uploading... {uploadProgress}%</p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <Input
                          type="url"
                          placeholder="https://example.com/image.jpg"
                          value={formData.image}
                          onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                          className="text-slate-900 bg-white border-2 placeholder:text-slate-400"
                        />
                      )}
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.isVideo === 1}
                          onChange={(e) => setFormData({ ...formData, isVideo: e.target.checked ? 1 : 0 })}
                          className="w-5 h-5"
                        />
                        <span className="font-semibold text-slate-900">🎬 This is a video</span>
                      </label>
                      <Button type="submit" disabled={loading || uploading} className="ml-auto gap-2 bg-purple-600 hover:bg-purple-700">
                        {loading || uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                        {uploading ? "Uploading..." : "Add Item"}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              {/* Portfolio Grid */}
              <Card className="bg-white shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="text-slate-900">Portfolio Items ({portfolio.length})</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  {portfolio.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      <FolderOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No portfolio items yet. Add your first project above!</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {portfolio.map((item) => (
                        <div key={item.id} className="border-2 border-slate-200 rounded-xl overflow-hidden hover:border-purple-300 transition-all hover:shadow-lg group">
                          <div className="aspect-video relative bg-slate-100">
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "https://via.placeholder.com/400x300?text=Image+Error";
                              }}
                            />
                            <span className={`absolute top-2 left-2 text-xs px-2 py-1 rounded-full font-medium text-white ${
                              item.category === "web" ? "bg-cyan-500" :
                              item.category === "graphic" ? "bg-purple-500" : "bg-amber-500"
                            }`}>
                              {item.category === "web" ? "🌐 Web" : item.category === "graphic" ? "🎨 Design" : "🎬 Video"}
                            </span>
                          </div>
                          <div className="p-3 bg-slate-50">
                            {editingPortfolio === item.id ? (
                              <div className="space-y-2">
                                <Input
                                  value={item.title}
                                  onChange={(e) => setPortfolio(portfolio.map(p => p.id === item.id ? { ...p, title: e.target.value } : p))}
                                  className="text-sm text-slate-900"
                                />
                                <Input
                                  value={item.image}
                                  onChange={(e) => setPortfolio(portfolio.map(p => p.id === item.id ? { ...p, image: e.target.value } : p))}
                                  className="text-sm text-slate-900"
                                  placeholder="Image URL"
                                />
                                <div className="flex gap-2">
                                  <Button size="sm" onClick={() => handleUpdatePortfolio(item.id, { title: item.title, image: item.image })} className="bg-green-600">
                                    <Check className="h-3 w-3" />
                                  </Button>
                                  <Button size="sm" variant="outline" onClick={() => { setEditingPortfolio(null); loadPortfolio(); }}>
                                    <X className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <h3 className="font-bold text-slate-900 text-sm truncate">{item.title}</h3>
                                {item.client && <p className="text-slate-500 text-xs truncate">👤 {item.client}</p>}
                                <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Button size="sm" variant="outline" onClick={() => setEditingPortfolio(item.id)} className="h-7 px-2">
                                    <Pencil className="h-3 w-3" />
                                  </Button>
                                  <Button size="sm" variant="outline" onClick={() => handleDeletePortfolio(item.id)} className="h-7 px-2 text-red-600 hover:bg-red-50">
                                    <Trash2 className="h-3 w-3" />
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
              {/* Add Asset Form */}
              <Card className="bg-white shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    Upload New Asset
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleAddAsset} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-bold text-slate-900 block mb-2">📝 Asset Name *</label>
                      <Input
                        placeholder="e.g., Hero Background"
                        value={assetForm.name}
                        onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })}
                        className="text-slate-900 bg-white border-2 placeholder:text-slate-400"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-bold text-slate-900 block mb-2">📂 Asset Type *</label>
                      <Select value={assetForm.type} onValueChange={(val) => setAssetForm({ ...assetForm, type: val })}>
                        <SelectTrigger className="border-2 text-slate-900">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="portfolio">Portfolio</SelectItem>
                          <SelectItem value="hero">Hero Section</SelectItem>
                          <SelectItem value="service">Service Image</SelectItem>
                          <SelectItem value="about">About Section</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-bold text-slate-900 block mb-2">🔗 Asset URL *</label>
                      <Input
                        type="url"
                        placeholder="https://..."
                        value={assetForm.url}
                        onChange={(e) => setAssetForm({ ...assetForm, url: e.target.value })}
                        className="text-slate-900 bg-white border-2 placeholder:text-slate-400"
                      />
                    </div>
                    <div className="md:col-span-3 flex justify-end">
                      <Button type="submit" disabled={loading} className="gap-2 bg-amber-600 hover:bg-amber-700">
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                        Upload Asset
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              {/* Assets Grid */}
              <Card className="bg-white shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="text-slate-900">Uploaded Assets ({assets.length})</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  {assets.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      <Upload className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No assets uploaded yet. Add your first asset above!</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {assets.map((asset) => (
                        <div key={asset.id} className="border-2 border-slate-200 rounded-xl overflow-hidden hover:border-amber-300 transition-all hover:shadow-lg group">
                          <div className="aspect-video relative bg-slate-100">
                            <img
                              src={asset.url}
                              alt={asset.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "https://via.placeholder.com/400x300?text=Asset";
                              }}
                            />
                            <span className="absolute top-2 left-2 text-xs px-2 py-1 rounded-full font-medium text-white bg-amber-500">
                              {asset.type}
                            </span>
                          </div>
                          <div className="p-3 bg-slate-50 flex items-center justify-between">
                            <div className="min-w-0 flex-1">
                              <h3 className="font-bold text-slate-900 text-sm truncate">{asset.name}</h3>
                              <p className="text-slate-500 text-xs">📅 {asset.createdAt ? format(new Date(asset.createdAt), "MMM d, yyyy") : "N/A"}</p>
                            </div>
                            <Button size="sm" variant="outline" onClick={() => handleDeleteAsset(asset.id)} className="h-7 px-2 text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Trash2 className="h-3 w-3" />
                            </Button>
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
                </CardHeader>
                <CardContent className="p-6">
                  {messages.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      <Mail className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No messages yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {messages.map((msg) => (
                        <div key={msg.id} className="border-2 border-slate-200 rounded-xl p-4 hover:border-rose-300 transition-colors">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h3 className="font-bold text-slate-900">{msg.name}</h3>
                              <p className="text-slate-600 text-sm">{msg.email}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-slate-500 text-xs">{format(new Date(msg.date), "MMM d, yyyy")}</span>
                              <Button size="sm" variant="outline" onClick={() => handleDeleteMessage(msg.id)} className="h-7 px-2 text-red-600 hover:bg-red-50">
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                          <h4 className="font-semibold text-slate-800 mb-1">{msg.subject}</h4>
                          <p className="text-slate-600 text-sm">{msg.message}</p>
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
