import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Mail, Plus, LogOut, Package, Loader2, Upload } from "lucide-react";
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

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  
  // Form state for adding portfolio items
  const [formData, setFormData] = useState({
    title: "",
    category: "web" as "web" | "graphic" | "video",
    image: "",
    client: "",
    isVideo: 0
  });

  // Form state for adding assets
  const [assetForm, setAssetForm] = useState({
    name: "",
    type: "portfolio",
    url: "",
    mimeType: ""
  });

  // File upload state
  const [uploadMethod, setUploadMethod] = useState<"link" | "device">("link");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [portfolioUploadMethod, setPortfolioUploadMethod] = useState<"link" | "device">("link");
  const [portfolioSelectedFile, setPortfolioSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    // Check if already logged in
    const auth = sessionStorage.getItem("lumina_admin_auth");
    if (auth === "true") {
      setIsAuthenticated(true);
      loadMessages();
      loadPortfolio();
      loadAssets();
    }
  }, []);

  const loadMessages = () => {
    const stored = localStorage.getItem("lumina_messages");
    if (stored) {
      setMessages(JSON.parse(stored));
    } else {
      const dummyData = [
        {
          id: 1,
          name: "John Doe",
          email: "john@example.com",
          subject: "Website Redesign Inquiry",
          message: "Hi, I'm looking to redesign my company website. Do you have availability?",
          date: new Date(Date.now() - 86400000).toISOString()
        },
        {
          id: 2,
          name: "Alice Smith",
          email: "alice@studio.com",
          subject: "Logo Design Project",
          message: "We need a new logo for our startup. Can you send over your pricing?",
          date: new Date(Date.now() - 172800000).toISOString()
        }
      ];
      localStorage.setItem("lumina_messages", JSON.stringify(dummyData));
      setMessages(dummyData);
    }
  };

  const loadPortfolio = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/portfolio");
      if (response.ok) {
        const items = await response.json();
        setPortfolio(items);
      }
    } catch (error) {
      console.error("Failed to load portfolio items:", error);
      toast({
        title: "Error",
        description: "Failed to load portfolio items",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddPortfolioItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) {
      toast({
        title: "Validation Error",
        description: "Please fill in project title",
        variant: "destructive"
      });
      return;
    }

    if (portfolioUploadMethod === "link" && !formData.image) {
      toast({
        title: "Validation Error",
        description: "Please enter an image URL",
        variant: "destructive"
      });
      return;
    }

    if (portfolioUploadMethod === "device" && !portfolioSelectedFile) {
      toast({
        title: "Validation Error",
        description: "Please select an image file",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      let imageUrl = formData.image;

      if (portfolioUploadMethod === "device" && portfolioSelectedFile) {
        const reader = new FileReader();
        await new Promise((resolve) => {
          reader.onload = () => {
            imageUrl = reader.result as string;
            resolve(null);
          };
          reader.readAsDataURL(portfolioSelectedFile);
        });
      }

      const response = await fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          category: formData.category,
          image: imageUrl,
          client: formData.client,
          isVideo: formData.isVideo
        })
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Portfolio item added successfully"
        });
        setFormData({ title: "", category: "web", image: "", client: "", isVideo: 0 });
        setPortfolioSelectedFile(null);
        setPortfolioUploadMethod("link");
        await loadPortfolio();
      } else {
        throw new Error("Failed to add portfolio item");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add portfolio item",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePortfolio = async (id: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/portfolio/${id}`, { method: "DELETE" });
      if (response.ok) {
        toast({
          title: "Success",
          description: "Portfolio item deleted successfully"
        });
        await loadPortfolio();
      } else {
        throw new Error("Failed to delete");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete portfolio item",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const loadAssets = async () => {
    try {
      const response = await fetch("/api/assets");
      if (response.ok) {
        const items = await response.json();
        setAssets(items);
      }
    } catch (error) {
      console.error("Failed to load assets:", error);
    }
  };

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetForm.name) {
      toast({
        title: "Validation Error",
        description: "Please fill in asset name",
        variant: "destructive"
      });
      return;
    }

    if (uploadMethod === "link" && !assetForm.url) {
      toast({
        title: "Validation Error",
        description: "Please enter an image/video URL",
        variant: "destructive"
      });
      return;
    }

    if (uploadMethod === "device" && !selectedFile) {
      toast({
        title: "Validation Error",
        description: "Please select a file from your device",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      let assetUrl = assetForm.url;

      if (uploadMethod === "device" && selectedFile) {
        const reader = new FileReader();
        await new Promise((resolve) => {
          reader.onload = () => {
            assetUrl = reader.result as string;
            resolve(null);
          };
          reader.readAsDataURL(selectedFile);
        });
      }

      const response = await fetch("/api/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: assetForm.name,
          type: assetForm.type,
          url: assetUrl,
          mimeType: selectedFile?.type
        })
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Asset uploaded successfully"
        });
        setAssetForm({ name: "", type: "portfolio", url: "", mimeType: "" });
        setSelectedFile(null);
        setUploadMethod("link");
        await loadAssets();
      } else {
        throw new Error("Failed to add asset");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload asset",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAsset = async (id: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/assets/${id}`, { method: "DELETE" });
      if (response.ok) {
        toast({
          title: "Success",
          description: "Asset deleted successfully"
        });
        await loadAssets();
      } else {
        throw new Error("Failed to delete");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete asset",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple mock authentication
    if (password === "admin" || password === "demo") {
      sessionStorage.setItem("lumina_admin_auth", "true");
      setIsAuthenticated(true);
      loadMessages();
      toast({
        title: "Welcome back",
        description: "You have successfully logged in to the admin panel.",
      });
    } else {
      toast({
        title: "Access Denied",
        description: "Incorrect password. Try 'admin' or 'demo'.",
        variant: "destructive"
      });
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("lumina_admin_auth");
    setIsAuthenticated(false);
    setPassword("");
  };

  const handleDelete = (id: number) => {
    const updated = messages.filter(m => m.id !== id);
    setMessages(updated);
    localStorage.setItem("lumina_messages", JSON.stringify(updated));
    toast({
      title: "Message Deleted",
      description: "The message has been removed.",
    });
  };

  const filteredMessages = messages.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary/30 p-4">
        <Card className="w-full max-w-md shadow-2xl shadow-black/5 border-white/50 bg-white/80 backdrop-blur-sm">
          <CardHeader className="space-y-1 text-center pb-8">
            <CardTitle className="font-serif text-3xl font-medium">Admin Login</CardTitle>
            <CardDescription>Enter your credentials to access the dashboard</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Input 
                  type="password" 
                  placeholder="Password (hint: admin)" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 rounded-xl"
                />
              </div>
              <Button type="submit" className="w-full h-12 rounded-full text-lg">
                Login
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/10 flex flex-col font-sans">
      {/* Admin Navbar */}
      <header className="bg-white border-b border-border/40 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <span className="font-serif text-2xl font-medium text-primary">Lumina.</span>
          <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-medium uppercase tracking-wider">Admin</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-muted-foreground hidden sm:block">Welcome, Admin</div>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-destructive hover:text-destructive hover:bg-destructive/10">
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="flex-grow p-4 md:p-8 max-w-7xl mx-auto w-full">
        <h1 className="font-serif text-3xl font-medium mb-2">Dashboard</h1>
        <p className="text-muted-foreground mb-8">Manage your portfolio and inquiries.</p>

        <Tabs defaultValue="portfolio" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="portfolio" data-testid="tab-portfolio">Portfolio</TabsTrigger>
            <TabsTrigger value="assets" data-testid="tab-assets">Assets</TabsTrigger>
            <TabsTrigger value="messages" data-testid="tab-messages">Messages</TabsTrigger>
          </TabsList>

          {/* Portfolio Tab */}
          <TabsContent value="portfolio" className="space-y-6">
            {/* Add Portfolio Form */}
            <Card className="border border-border bg-slate-50 shadow-sm">
              <CardHeader className="border-b border-border bg-gradient-to-r from-slate-100 to-slate-50">
                <CardTitle className="font-medium text-lg flex items-center gap-2 text-foreground">
                  <Plus className="h-5 w-5" />
                  Add New Project
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleAddPortfolioItem} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-base font-bold text-slate-900 block mb-3">📝 Project Title *</label>
                      <Input
                        placeholder="e.g., E-Commerce Platform"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="border-2 border-border placeholder:text-slate-400 text-slate-900 font-semibold"
                        data-testid="input-title"
                      />
                    </div>
                    <div>
                      <label className="text-base font-bold text-slate-900 block mb-3">📂 Category *</label>
                      <Select value={formData.category} onValueChange={(val: any) => setFormData({ ...formData, category: val })}>
                        <SelectTrigger className="mt-1 border-border" data-testid="select-category">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="web">Website Design</SelectItem>
                          <SelectItem value="graphic">Graphic Design</SelectItem>
                          <SelectItem value="video">Video Editing</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Upload Method Selector */}
                  <div className="border-2 border-cyan-300 rounded-lg p-5 bg-cyan-50">
                    <label className="text-base font-bold text-slate-900 block mb-4">⬆️ Upload Method *</label>
                    <div className="flex gap-6">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="portfolioUploadMethod"
                          value="link"
                          checked={portfolioUploadMethod === "link"}
                          onChange={() => setPortfolioUploadMethod("link")}
                          className="w-5 h-5"
                        />
                        <span className="text-base font-semibold text-slate-900">Upload from Link</span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="portfolioUploadMethod"
                          value="device"
                          checked={portfolioUploadMethod === "device"}
                          onChange={() => setPortfolioUploadMethod("device")}
                          className="w-5 h-5"
                        />
                        <span className="text-base font-semibold text-slate-900">Upload from Device</span>
                      </label>
                    </div>
                  </div>

                  {/* Link Input */}
                  {portfolioUploadMethod === "link" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-base font-bold text-slate-900 block mb-3">🔗 Image URL *</label>
                        <Input
                          type="url"
                          placeholder="https://example.com/image.jpg"
                          value={formData.image}
                          onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                          className="border-2 border-border placeholder:text-slate-400 text-slate-900 font-semibold"
                          data-testid="input-image"
                        />
                      </div>
                      <div>
                        <label className="text-base font-bold text-slate-900 block mb-3">👤 Client Name</label>
                        <Input
                          placeholder="e.g., Acme Corp"
                          value={formData.client}
                          onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                          className="border-2 border-border placeholder:text-slate-400 text-slate-900 font-semibold"
                          data-testid="input-client"
                        />
                      </div>
                    </div>
                  )}

                  {/* File Upload */}
                  {portfolioUploadMethod === "device" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-base font-bold text-slate-900 block mb-3">🖼️ Select Image *</label>
                        <div className="border-2 border-dashed border-border rounded-lg p-6 bg-white text-center cursor-pointer hover:bg-slate-50 transition-colors">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setPortfolioSelectedFile(e.target.files?.[0] || null)}
                            className="hidden"
                            id="portfolio-file-upload"
                            data-testid="input-portfolio-file"
                          />
                          <label htmlFor="portfolio-file-upload" className="cursor-pointer">
                            <Upload className="h-8 w-8 mx-auto mb-2 text-cyan-600" />
                            <p className="text-sm font-medium text-foreground">Click to select or drag and drop</p>
                            <p className="text-xs text-foreground/60 mt-1">PNG, JPG, GIF, etc.</p>
                            {portfolioSelectedFile && (
                              <div className="mt-3 p-3 bg-cyan-50 rounded border border-cyan-200">
                                <p className="text-xs font-medium text-cyan-900">Selected: {portfolioSelectedFile.name}</p>
                                <p className="text-xs text-cyan-700">{(portfolioSelectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                              </div>
                            )}
                          </label>
                        </div>
                      </div>
                      <div>
                        <label className="text-base font-bold text-slate-900 block mb-3">👤 Client Name</label>
                        <Input
                          placeholder="e.g., Acme Corp"
                          value={formData.client}
                          onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                          className="border-2 border-border placeholder:text-slate-400 text-slate-900 font-semibold"
                          data-testid="input-client"
                        />
                      </div>
                    </div>
                  )}

                  <div className="bg-purple-50 border-2 border-purple-300 rounded-lg p-4">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isVideo === 1}
                        onChange={(e) => setFormData({ ...formData, isVideo: e.target.checked ? 1 : 0 })}
                        className="w-5 h-5 rounded"
                      />
                      <span className="text-base font-bold text-slate-900">🎬 Is Video?</span>
                    </label>
                  </div>

                  <Button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-medium"
                    data-testid="button-add-project"
                  >
                    {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                    {loading ? "Adding..." : "Add Project"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Portfolio List */}
            <Card className="border border-border bg-slate-50 shadow-sm">
              <CardHeader className="border-b border-border bg-gradient-to-r from-slate-100 to-slate-50">
                <CardTitle className="font-medium text-lg flex items-center gap-2 text-foreground">
                  <Package className="h-5 w-5" />
                  Portfolio Items ({portfolio.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {loading && portfolio.length === 0 ? (
                  <div className="p-12 text-center bg-white">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-foreground/40" />
                  </div>
                ) : portfolio.length === 0 ? (
                  <div className="p-12 text-center text-foreground/60 bg-white">
                    <Package className="h-12 w-12 mx-auto mb-3 text-foreground/30" />
                    <p className="font-medium">No portfolio items yet</p>
                    <p className="text-sm">Add your first project above to get started</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border bg-white">
                    {portfolio.map((item) => (
                      <div key={item.id} className="p-6 hover:bg-slate-50 transition-colors group flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground">{item.title}</h3>
                          <div className="flex items-center gap-3 mt-2 text-sm">
                            <span className="bg-cyan-100 text-cyan-900 px-2 py-1 rounded text-xs font-semibold">
                              {item.category === "web" && "Web Design"}
                              {item.category === "graphic" && "Graphic Design"}
                              {item.category === "video" && "Video Editing"}
                            </span>
                            {item.client && <span className="text-foreground/70">Client: {item.client}</span>}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeletePortfolio(item.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity font-medium"
                          data-testid={`button-delete-${item.id}`}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Assets Tab */}
          <TabsContent value="assets" className="space-y-6">
            {/* Upload Asset Form */}
            <Card className="border border-border bg-slate-50 shadow-sm">
              <CardHeader className="border-b border-border bg-gradient-to-r from-slate-100 to-slate-50">
                <CardTitle className="font-medium text-lg flex items-center gap-2 text-foreground">
                  <Upload className="h-5 w-5" />
                  Upload Asset
                </CardTitle>
                <p className="text-sm text-slate-700 font-semibold mt-1">Upload images and videos from your device or provide a link</p>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleAddAsset} className="space-y-6">
                  {/* Asset Name & Type */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-base font-bold text-slate-900 block mb-3">📝 Asset Name *</label>
                      <Input
                        placeholder="e.g., Hero Background"
                        value={assetForm.name}
                        onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })}
                        className="border-2 border-border placeholder:text-slate-400 text-slate-900 font-semibold"
                        data-testid="input-asset-name"
                      />
                    </div>
                    <div>
                      <label className="text-base font-bold text-slate-900 block mb-3">📂 Asset Type *</label>
                      <Select value={assetForm.type} onValueChange={(val) => setAssetForm({ ...assetForm, type: val })}>
                        <SelectTrigger className="border-2 border-border" data-testid="select-asset-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="portfolio">Portfolio</SelectItem>
                          <SelectItem value="hero">Hero Section</SelectItem>
                          <SelectItem value="service">Service</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Upload Method Selector */}
                  <div className="border-2 border-cyan-300 rounded-lg p-5 bg-cyan-50">
                    <label className="text-base font-bold text-slate-900 block mb-4">⬆️ Upload Method *</label>
                    <div className="flex gap-6">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="uploadMethod"
                          value="link"
                          checked={uploadMethod === "link"}
                          onChange={() => setUploadMethod("link")}
                          className="w-5 h-5"
                        />
                        <span className="text-base font-semibold text-slate-900">Upload from Link</span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="uploadMethod"
                          value="device"
                          checked={uploadMethod === "device"}
                          onChange={() => setUploadMethod("device")}
                          className="w-5 h-5"
                        />
                        <span className="text-base font-semibold text-slate-900">Upload from Device</span>
                      </label>
                    </div>
                  </div>

                  {/* Link Input */}
                  {uploadMethod === "link" && (
                    <div>
                      <label className="text-base font-bold text-slate-900 block mb-3">🔗 Image/Video URL *</label>
                      <Input
                        type="url"
                        placeholder="https://example.com/image.jpg"
                        value={assetForm.url}
                        onChange={(e) => setAssetForm({ ...assetForm, url: e.target.value })}
                        className="border-2 border-border placeholder:text-slate-400 text-slate-900 font-semibold"
                        data-testid="input-asset-url"
                      />
                      <p className="text-sm text-slate-700 font-semibold mt-3">Paste a direct link to an image or video file</p>
                    </div>
                  )}

                  {/* File Upload */}
                  {uploadMethod === "device" && (
                    <div>
                      <label className="text-base font-bold text-slate-900 block mb-3">🖼️ Select File *</label>
                      <div className="border-2 border-dashed border-border rounded-lg p-6 bg-white text-center cursor-pointer hover:bg-slate-50 transition-colors">
                        <input
                          type="file"
                          accept="image/*,video/*"
                          onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                          className="hidden"
                          id="file-upload"
                          data-testid="input-file-upload"
                        />
                        <label htmlFor="file-upload" className="cursor-pointer">
                          <Upload className="h-8 w-8 mx-auto mb-2 text-cyan-600" />
                          <p className="text-sm font-medium text-foreground">Click to select or drag and drop</p>
                          <p className="text-xs text-foreground/60 mt-1">PNG, JPG, GIF, MP4, WebM, etc.</p>
                          {selectedFile && (
                            <div className="mt-3 p-3 bg-cyan-50 rounded border border-cyan-200">
                              <p className="text-xs font-medium text-cyan-900">Selected: {selectedFile.name}</p>
                              <p className="text-xs text-cyan-700">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                          )}
                        </label>
                      </div>
                    </div>
                  )}

                  <Button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-medium"
                    data-testid="button-upload-asset"
                  >
                    {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
                    {loading ? "Uploading..." : "Upload Asset"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Assets List */}
            <Card className="border border-border bg-slate-50 shadow-sm">
              <CardHeader className="border-b border-border bg-gradient-to-r from-slate-100 to-slate-50">
                <CardTitle className="font-medium text-lg text-foreground">All Assets ({assets.length})</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {assets.length === 0 ? (
                  <div className="p-12 text-center text-foreground/60">
                    <Package className="h-12 w-12 mx-auto mb-3 text-foreground/30" />
                    <p className="font-medium">No assets yet</p>
                    <p className="text-sm">Upload your first image or video to get started</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full bg-white">
                      <thead className="bg-slate-100 border-b border-border">
                        <tr>
                          <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Name</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Type</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">URL</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {assets.map((asset) => (
                          <tr key={asset.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4 text-sm font-medium text-foreground">{asset.name}</td>
                            <td className="px-6 py-4 text-sm">
                              <span className="bg-cyan-100 text-cyan-900 px-2 py-1 rounded text-xs font-semibold">
                                {asset.type}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm truncate max-w-xs">
                              <a href={asset.url} target="_blank" rel="noopener noreferrer" className="hover:underline text-cyan-600 font-medium">
                                View
                              </a>
                            </td>
                            <td className="px-6 py-4 text-sm">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteAsset(asset.id)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 font-medium"
                                data-testid={`button-delete-asset-${asset.id}`}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages" className="space-y-6">
            <Card className="bg-white border-none shadow-sm">
              <CardHeader className="border-b border-border/10 bg-secondary/5">
                <CardTitle className="font-medium text-lg">Recent Messages ({messages.length})</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {filteredMessages.length === 0 ? (
                  <div className="p-12 text-center text-muted-foreground">
                    No messages found.
                  </div>
                ) : (
                  <div className="divide-y divide-border/10">
                    {filteredMessages.map((msg) => (
                      <div key={msg.id} className="p-6 hover:bg-secondary/5 transition-colors group">
                        <div className="flex flex-col md:flex-row justify-between gap-4 mb-3">
                          <div>
                            <h3 className="font-medium text-foreground">{msg.name}</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                              <Mail className="h-3 w-3" /> {msg.email}
                            </div>
                          </div>
                        </div>
                        <h4 className="font-medium text-sm mb-2 text-foreground/90">{msg.subject}</h4>
                        <p className="text-sm text-muted-foreground leading-relaxed bg-secondary/10 p-4 rounded-lg">
                          {msg.message}
                        </p>
                        <div className="flex justify-end mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(msg.id)}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
