import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useSiteContent } from "@/hooks/useSiteContent";
import { Mail, MapPin, Phone, Loader2 } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(5, "Subject is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export default function Contact() {
  const { toast } = useToast();
  const { get, loading } = useSiteContent();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log("Form submitted with values:", values);
    setIsSubmitting(true);
    try {
      console.log("Sending POST request to /api/contact-messages");
      const response = await fetch("/api/contact-messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });

      console.log("Response status:", response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log("Message saved successfully:", data);
        toast({
          title: "Message Sent",
          description: "We've received your message and will get back to you soon.",
        });
        form.reset();
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error("Error response:", errorData);
        toast({
          title: "Error",
          description: errorData.error || "Failed to send message. Please try again.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Contact form error:", error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const contactEmail = get("contact-email", "hello@lumina.agency");
  const contactPhone = get("contact-phone", "+1 (555) 123-4567");
  const contactAddress = get("contact-address", "123 Creative Ave, Design District\nNew York, NY 10012");
  const contactWhatsapp = get("contact-whatsapp");

  return (
    <Layout>
      <div className="relative py-24 border-b border-white/[0.08]">
        <div className="absolute inset-0 bg-[#030303]" />
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-rose-500/[0.05] blur-3xl" />
        <div className="container px-4 md:px-6 text-center relative z-10">
          <h1 className="font-serif text-5xl font-medium mb-4 text-white">{get("contact-title", "Get in Touch")}</h1>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            {get("contact-description", "Have a project in mind? We'd love to hear from you.")}
          </p>
        </div>
      </div>

      <div className="container px-4 md:px-6 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          
          {/* Contact Info */}
          <div className="space-y-10">
            <div>
              <h2 className="font-serif text-3xl font-medium mb-6 text-white">Let's start a conversation</h2>
              <p className="text-white/60 leading-relaxed">
                Whether you're interested in a new website, a branding overhaul, or professional video editing, our team is ready to help you achieve your goals.
              </p>
            </div>
            
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-6 h-6 text-rose-400 animate-spin" />
              </div>
            ) : (
              <div className="space-y-6">
                {contactAddress && (
                  <div className="flex items-start gap-4">
                    <div className="bg-white/[0.05] p-3 rounded-full text-rose-400 border border-white/[0.08]">
                      <MapPin className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-medium text-lg text-white">Visit Us</h3>
                      <p className="text-white/60 whitespace-pre-line">{contactAddress}</p>
                    </div>
                  </div>
                )}
                
                {contactEmail && (
                  <div className="flex items-start gap-4">
                    <div className="bg-white/[0.05] p-3 rounded-full text-rose-400 border border-white/[0.08]">
                      <Mail className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-medium text-lg text-white">Email Us</h3>
                      <a href={`mailto:${contactEmail}`} className="text-white/60 hover:text-white transition-colors">
                        {contactEmail}
                      </a>
                    </div>
                  </div>
                )}
                
                {contactPhone && (
                  <div className="flex items-start gap-4">
                    <div className="bg-white/[0.05] p-3 rounded-full text-rose-400 border border-white/[0.08]">
                      <Phone className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-medium text-lg text-white">Call Us</h3>
                      <a href={`tel:${contactPhone}`} className="text-white/60 hover:text-white transition-colors">
                        {contactPhone}
                      </a>
                      <p className="text-xs text-white/40 mt-1">Mon-Fri, 9am - 6pm</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {contactWhatsapp && (
              <div className="pt-4">
                <Button 
                  variant="outline" 
                  className="w-full border-green-500/50 text-green-400 hover:bg-green-500/10 hover:text-green-300 hover:border-green-500"
                  onClick={() => window.open(`https://wa.me/${contactWhatsapp.replace(/\D/g, '')}`, "_blank")}
                >
                  Chat on WhatsApp
                </Button>
              </div>
            )}
          </div>

          {/* Form */}
          <div className="bg-white/[0.03] p-8 rounded-3xl shadow-xl shadow-black/20 border border-white/[0.08] backdrop-blur-md">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit, (errors) => {
                console.log("Form validation errors:", errors);
                toast({
                  title: "Please fill all fields",
                  description: "Check that all fields are filled correctly.",
                  variant: "destructive"
                });
              })} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Your name" {...field} className="rounded-xl h-12 bg-white/[0.05] border-white/[0.1] text-white focus:bg-white/[0.1] placeholder:text-white/20" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Email</FormLabel>
                      <FormControl>
                        <Input placeholder="your@email.com" {...field} className="rounded-xl h-12 bg-white/[0.05] border-white/[0.1] text-white focus:bg-white/[0.1] placeholder:text-white/20" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Subject</FormLabel>
                      <FormControl>
                        <Input placeholder="Project Inquiry" {...field} className="rounded-xl h-12 bg-white/[0.05] border-white/[0.1] text-white focus:bg-white/[0.1] placeholder:text-white/20" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Message</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Tell us about your project..." {...field} className="rounded-xl min-h-[150px] bg-white/[0.05] border-white/[0.1] text-white focus:bg-white/[0.1] placeholder:text-white/20 resize-none" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full rounded-full h-12 text-lg bg-white text-black hover:bg-white/90 disabled:opacity-50"
                  data-testid="button-submit-contact"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Send Message"
                  )}
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </Layout>
  );
}
