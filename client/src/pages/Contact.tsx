import { useState } from "react";
import { motion } from "framer-motion";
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
import { ScrollReveal } from "@/components/ScrollReveal";
import { SEO } from "@/components/SEO";
import { Mail, MapPin, Phone, Loader2, Send, CheckCircle } from "lucide-react";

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
  const [isSuccess, setIsSuccess] = useState(false);
  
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
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/contact-messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });
      
      if (response.ok) {
        setIsSuccess(true);
        toast({
          title: "Message Sent",
          description: "We've received your message and will get back to you soon.",
        });
        form.reset();
        setTimeout(() => setIsSuccess(false), 3000);
      } else {
        const errorData = await response.json().catch(() => ({}));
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

  const contactInfo = [
    { icon: MapPin, title: "Visit Us", content: contactAddress, show: !!contactAddress },
    { icon: Mail, title: "Email Us", content: contactEmail, href: `mailto:${contactEmail}`, show: !!contactEmail },
    { icon: Phone, title: "Call Us", content: contactPhone, href: `tel:${contactPhone}`, subtitle: "Mon-Fri, 9am - 6pm", show: !!contactPhone },
  ].filter(item => item.show);

  return (
    <Layout>
      <SEO 
        title="Contact" 
        description="Get in touch with Lumina Creative Agency. Let's discuss your next project and bring your vision to life." 
      />
      <div className="relative py-24 border-b border-white/[0.08]">
        <div className="absolute inset-0 bg-[#030303]" />
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-rose-500/[0.05] blur-3xl" />
        <div className="container px-4 md:px-6 text-center relative z-10">
          <ScrollReveal variant="fadeUp">
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-block text-rose-400 font-medium tracking-wider text-sm uppercase mb-4"
            >
              Contact
            </motion.span>
            <h1 className="font-serif text-5xl font-medium mb-4 text-white">{get("contact-title", "Get in Touch")}</h1>
            <p className="text-lg text-white/60 max-w-2xl mx-auto">
              {get("contact-description", "Have a project in mind? We'd love to hear from you.")}
            </p>
          </ScrollReveal>
        </div>
      </div>

      <div className="container px-4 md:px-6 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          
          <ScrollReveal variant="slideRight">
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
                  {contactInfo.map((item, i) => (
                    <motion.div 
                      key={item.title}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      whileHover={{ x: 5 }}
                      className="flex items-start gap-4 group cursor-default"
                    >
                      <motion.div 
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className="bg-gradient-to-br from-rose-500/20 to-indigo-500/20 p-3 rounded-2xl text-rose-400 border border-white/[0.08] group-hover:border-rose-500/30 transition-colors"
                      >
                        <item.icon className="h-6 w-6" />
                      </motion.div>
                      <div>
                        <h3 className="font-medium text-lg text-white">{item.title}</h3>
                        {item.href ? (
                          <a href={item.href} className="text-white/60 hover:text-rose-400 transition-colors">
                            {item.content}
                          </a>
                        ) : (
                          <p className="text-white/60 whitespace-pre-line">{item.content}</p>
                        )}
                        {item.subtitle && (
                          <p className="text-xs text-white/40 mt-1">{item.subtitle}</p>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {contactWhatsapp && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="pt-4"
                >
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => window.open(`https://wa.me/${contactWhatsapp.replace(/\D/g, '')}`, "_blank")}
                    className="w-full py-3 px-6 rounded-xl border border-green-500/50 text-green-400 hover:bg-green-500/10 hover:border-green-500 transition-all font-medium"
                  >
                    Chat on WhatsApp
                  </motion.button>
                </motion.div>
              )}
            </div>
          </ScrollReveal>

          <ScrollReveal variant="slideLeft" delay={0.2}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-white/[0.05] to-white/[0.02] p-8 md:p-10 rounded-3xl shadow-xl shadow-black/20 border border-white/[0.08] backdrop-blur-md relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-40 h-40 bg-rose-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
              
              <div className="relative z-10">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white">Name</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Your name" 
                              {...field} 
                              className="rounded-xl h-12 bg-white/[0.05] border-white/[0.1] text-white focus:bg-white/[0.1] focus:border-rose-500/50 placeholder:text-white/30 transition-all" 
                            />
                          </FormControl>
                          <FormMessage className="text-rose-400" />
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
                            <Input 
                              placeholder="your@email.com" 
                              {...field} 
                              className="rounded-xl h-12 bg-white/[0.05] border-white/[0.1] text-white focus:bg-white/[0.1] focus:border-rose-500/50 placeholder:text-white/30 transition-all" 
                            />
                          </FormControl>
                          <FormMessage className="text-rose-400" />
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
                            <Input 
                              placeholder="Project Inquiry" 
                              {...field} 
                              className="rounded-xl h-12 bg-white/[0.05] border-white/[0.1] text-white focus:bg-white/[0.1] focus:border-rose-500/50 placeholder:text-white/30 transition-all" 
                            />
                          </FormControl>
                          <FormMessage className="text-rose-400" />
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
                            <Textarea 
                              placeholder="Tell us about your project..." 
                              {...field} 
                              className="rounded-xl min-h-[150px] bg-white/[0.05] border-white/[0.1] text-white focus:bg-white/[0.1] focus:border-rose-500/50 placeholder:text-white/30 resize-none transition-all" 
                            />
                          </FormControl>
                          <FormMessage className="text-rose-400" />
                        </FormItem>
                      )}
                    />
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Button 
                        type="submit" 
                        disabled={isSubmitting || isSuccess}
                        className="w-full rounded-full h-12 text-lg bg-[#110a29] hover:bg-[#1a1040] border-2 border-[#110a29] hover:border-[#3d2a6d] disabled:opacity-50 shadow-lg shadow-[#110a29]/30 transition-all duration-300"
                        data-testid="button-submit-contact"
                      >
                        {isSuccess ? (
                          <motion.span 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="flex items-center"
                          >
                            <CheckCircle className="mr-2 h-5 w-5" />
                            Sent Successfully!
                          </motion.span>
                        ) : isSubmitting ? (
                          <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send className="mr-2 h-5 w-5" />
                            Send Message
                          </>
                        )}
                      </Button>
                    </motion.div>
                  </form>
                </Form>
              </div>
            </motion.div>
          </ScrollReveal>
        </div>
      </div>
    </Layout>
  );
}
