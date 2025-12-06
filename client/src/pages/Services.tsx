import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ServiceSkeleton } from "@/components/PageSkeleton";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";

interface Service {
  id: string;
  title: string;
  description: string;
  icon?: string;
  imageUrl?: string;
  features?: string[];
  price?: string;
  sortOrder?: number;
}

export default function Services() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/services");
      if (response.ok) {
        setServices(await response.json());
      }
    } catch (error) {
      console.error("Failed to load services:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <SEO 
        title="Services" 
        description="Explore our comprehensive range of creative services including website development, graphic design, and video editing." 
      />
      <div className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-[#030303]" />
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-rose-500/[0.05] blur-3xl" />
        
        <div className="container px-4 md:px-6 text-center relative z-10">
          <ScrollReveal variant="fadeUp">
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-violet-400 font-semibold tracking-wider text-base md:text-lg uppercase mb-6"
            >
              What We Do
            </motion.span>
            <h1 className="font-serif text-5xl font-medium mb-6 text-white">Our Services</h1>
            <p className="text-xl md:text-2xl text-white/70 max-w-2xl mx-auto leading-relaxed">
              We provide a comprehensive range of creative solutions to help your business grow.
            </p>
          </ScrollReveal>
        </div>
      </div>

      <div className="container px-4 md:px-6 py-20 space-y-24 relative">
        {loading ? (
          <div className="space-y-24">
            <ServiceSkeleton />
            <ServiceSkeleton />
            <ServiceSkeleton />
          </div>
        ) : services.length === 0 ? (
          <ScrollReveal variant="fadeUp">
            <div className="text-center py-20">
              <motion.div 
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.4 }}
                className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-rose-500/20 to-indigo-500/20 border border-white/[0.08] flex items-center justify-center"
              >
                <svg className="w-12 h-12 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </motion.div>
              <h3 className="text-2xl font-serif font-medium text-white mb-2">Services Coming Soon</h3>
              <p className="text-white/50 max-w-md mx-auto">
                We're preparing our service offerings. Check back soon to see what we can do for you.
              </p>
            </div>
          </ScrollReveal>
        ) : (
          services.map((service, index) => (
            <ScrollReveal 
              key={service.id} 
              variant={index % 2 === 0 ? "slideRight" : "slideLeft"}
              delay={0.1}
            >
              <motion.div
                className={`flex flex-col ${index % 2 === 1 ? 'md:flex-row-reverse' : 'md:flex-row'} gap-12 items-center`}
              >
                <motion.div 
                  className="w-full md:w-1/2"
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                >
                  {service.imageUrl ? (
                    <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-black/40 aspect-[4/3] border border-white/[0.08] group">
                      <img 
                        src={service.imageUrl} 
                        alt={service.title} 
                        className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#030303] via-transparent to-transparent opacity-40 transition-opacity group-hover:opacity-20" />
                    </div>
                  ) : (
                    <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-black/40 aspect-[4/3] border border-white/[0.08] bg-gradient-to-br from-rose-500/20 to-indigo-500/20 flex items-center justify-center">
                      <span className="text-7xl font-serif text-white/20">{service.title.charAt(0)}</span>
                    </div>
                  )}
                </motion.div>
                
                <div className="w-full md:w-1/2 space-y-6">
                  <motion.h2 
                    className="font-serif text-4xl font-medium text-white"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    {service.title}
                  </motion.h2>
                  <p className="text-lg text-white/60 leading-relaxed">
                    {service.description}
                  </p>
                  
                  {service.features && service.features.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {service.features.map((feature, i) => (
                        <motion.div 
                          key={feature} 
                          className="flex items-center gap-2"
                          initial={{ opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          viewport={{ once: true }}
                        >
                          <motion.div 
                            className="bg-gradient-to-br from-rose-500/20 to-indigo-500/20 p-1.5 rounded-full text-rose-400 border border-white/[0.1]"
                            whileHover={{ scale: 1.1 }}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </motion.div>
                          <span className="text-sm font-medium text-white/80">{feature}</span>
                        </motion.div>
                      ))}
                    </div>
                  )}
                  
                  <div className="pt-6 flex items-center gap-6">
                    {service.price && (
                      <motion.div 
                        className="text-xl font-serif font-medium text-transparent bg-clip-text bg-gradient-to-r from-rose-300 to-indigo-300"
                        whileHover={{ scale: 1.05 }}
                      >
                        {service.price}
                      </motion.div>
                    )}
                    <Link href="/contact">
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button className="rounded-full px-8 bg-white text-black hover:bg-white/90 shadow-lg shadow-white/10">
                          Book Now
                        </Button>
                      </motion.div>
                    </Link>
                  </div>
                </div>
              </motion.div>
            </ScrollReveal>
          ))
        )}
      </div>
      
      <section className="py-20 relative border-t border-white/[0.08]">
        <div className="absolute inset-0 bg-[#030303]" />
        <div className="container px-4 md:px-6 relative z-10">
          <ScrollReveal variant="fadeUp">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl font-medium mb-4 text-white">Frequently Asked Questions</h2>
            </div>
          </ScrollReveal>
          
          <div className="max-w-3xl mx-auto space-y-4">
            {[
              {
                q: "What is your typical turnaround time?",
                a: "Turnaround times vary by project scope. A standard website typically takes 2-4 weeks, while graphic design projects can be completed in 3-5 days."
              },
              {
                q: "Do you offer revisions?",
                a: "Yes! We include 3 rounds of revisions in all our packages to ensure you are completely satisfied with the final result."
              },
              {
                q: "How do we get started?",
                a: "Simply reach out via our contact form. We'll schedule a discovery call to discuss your needs and provide a custom proposal."
              }
            ].map((faq, i) => (
              <ScrollReveal key={i} variant="fadeUp" delay={i * 0.1}>
                <motion.div 
                  whileHover={{ scale: 1.01, x: 5 }}
                  className="bg-white/[0.03] rounded-xl p-6 shadow-sm border border-white/[0.08] hover:bg-white/[0.05] transition-all cursor-default"
                >
                  <h3 className="font-medium text-lg mb-2 text-white">{faq.q}</h3>
                  <p className="text-white/60">{faq.a}</p>
                </motion.div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
