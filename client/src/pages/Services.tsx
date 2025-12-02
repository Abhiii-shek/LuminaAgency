import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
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
      <div className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-[#030303]" />
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-rose-500/[0.05] blur-3xl" />
        
        <div className="container px-4 md:px-6 text-center relative z-10">
          <h1 className="font-serif text-5xl font-medium mb-4 text-white">Our Services</h1>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            We provide a comprehensive range of creative solutions to help your business grow.
          </p>
        </div>
      </div>

      <div className="container px-4 md:px-6 py-20 space-y-20 relative">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-rose-400 animate-spin" />
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-white/[0.03] border border-white/[0.08] flex items-center justify-center">
              <svg className="w-10 h-10 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-medium text-white/80 mb-2">Services Coming Soon</h3>
            <p className="text-white/50 max-w-md mx-auto">
              We're preparing our service offerings. Check back soon to see what we can do for you.
            </p>
          </div>
        ) : (
          services.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7 }}
              className={`flex flex-col ${index % 2 === 1 ? 'md:flex-row-reverse' : 'md:flex-row'} gap-12 items-center`}
            >
              <div className="w-full md:w-1/2">
                {service.imageUrl ? (
                  <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-black/40 aspect-[4/3] border border-white/[0.08]">
                    <img 
                      src={service.imageUrl} 
                      alt={service.title} 
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-105 opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#030303] via-transparent to-transparent opacity-40" />
                  </div>
                ) : (
                  <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-black/40 aspect-[4/3] border border-white/[0.08] bg-gradient-to-br from-rose-500/20 to-indigo-500/20 flex items-center justify-center">
                    <span className="text-6xl font-serif text-white/20">{service.title.charAt(0)}</span>
                  </div>
                )}
              </div>
              
              <div className="w-full md:w-1/2 space-y-6">
                <h2 className="font-serif text-4xl font-medium text-white">{service.title}</h2>
                <p className="text-lg text-white/60 leading-relaxed">
                  {service.description}
                </p>
                
                {service.features && service.features.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {service.features.map((feature) => (
                      <div key={feature} className="flex items-center gap-2">
                        <div className="bg-white/[0.05] p-1 rounded-full text-rose-400 border border-white/[0.1]">
                          <Check className="h-4 w-4" />
                        </div>
                        <span className="text-sm font-medium text-white/80">{feature}</span>
                      </div>
                    ))}
                  </div>
                )}
                
                <div className="pt-6 flex items-center gap-6">
                  {service.price && (
                    <div className="text-xl font-serif font-medium text-rose-300">
                      {service.price}
                    </div>
                  )}
                  <Link href="/contact">
                    <Button className="rounded-full px-8 bg-white text-black hover:bg-white/90">
                      Book Now
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
      
      {/* FAQ Section */}
      <section className="py-20 relative border-t border-white/[0.08]">
        <div className="absolute inset-0 bg-[#030303]" />
        <div className="container px-4 md:px-6 relative z-10">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-medium mb-4 text-white">Frequently Asked Questions</h2>
          </div>
          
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
              <div key={i} className="bg-white/[0.03] rounded-xl p-6 shadow-sm border border-white/[0.08] hover:bg-white/[0.05] transition-colors">
                <h3 className="font-medium text-lg mb-2 text-white">{faq.q}</h3>
                <p className="text-white/60">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
