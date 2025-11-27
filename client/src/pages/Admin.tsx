import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Mail, User, Calendar, Search, LogOut, MessageSquare } from "lucide-react";
import { format } from "date-fns";

interface Message {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
}

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    // Check if already logged in
    const auth = sessionStorage.getItem("lumina_admin_auth");
    if (auth === "true") {
      setIsAuthenticated(true);
      loadMessages();
    }
  }, []);

  const loadMessages = () => {
    const stored = localStorage.getItem("lumina_messages");
    if (stored) {
      setMessages(JSON.parse(stored));
    } else {
      // Add some dummy data if empty for demo purposes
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
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="font-serif text-3xl font-medium">Dashboard</h1>
            <p className="text-muted-foreground">Manage your messages and inquiries.</p>
          </div>
          <div className="relative w-full md:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search messages..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full md:w-80 bg-white rounded-full"
            />
          </div>
        </div>

        <div className="grid gap-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
             <Card className="bg-white border-none shadow-sm">
               <CardContent className="p-6 flex items-center gap-4">
                 <div className="bg-blue-50 p-3 rounded-full text-blue-600">
                   <MessageSquare className="h-6 w-6" />
                 </div>
                 <div>
                   <div className="text-2xl font-bold">{messages.length}</div>
                   <div className="text-sm text-muted-foreground">Total Messages</div>
                 </div>
               </CardContent>
             </Card>
          </div>

          <Card className="bg-white border-none shadow-sm overflow-hidden">
            <CardHeader className="border-b border-border/10 bg-secondary/5">
              <CardTitle className="font-medium text-lg">Recent Messages</CardTitle>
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
                        <div className="flex items-start gap-3">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-serif font-medium text-lg shrink-0">
                            {msg.name.charAt(0)}
                          </div>
                          <div>
                            <h3 className="font-medium text-foreground">{msg.name}</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Mail className="h-3 w-3" /> {msg.email}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground whitespace-nowrap">
                          <Calendar className="h-3 w-3" />
                          {format(new Date(msg.date), "MMM d, yyyy • h:mm a")}
                        </div>
                      </div>
                      
                      <div className="pl-0 md:pl-14">
                        <h4 className="font-medium text-sm mb-2 text-foreground/90">{msg.subject}</h4>
                        <p className="text-sm text-muted-foreground leading-relaxed bg-secondary/10 p-4 rounded-lg">
                          {msg.message}
                        </p>
                      </div>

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
        </div>
      </main>
    </div>
  );
}
