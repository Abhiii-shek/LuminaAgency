import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Layout } from "@/components/layout/Layout";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ScrollReveal";
import { HeroGeometric } from "@/components/ui/shape-landing-hero";
import { ClientLogoCarousel } from "@/components/ClientLogoCarousel";
import { CardSkeleton, TestimonialSkeleton } from "@/components/PageSkeleton";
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
}

interface Testimonial {
  id: string;
  name: string;
  role: string;
  company?: string;
  quote: string;
  avatarUrl?: string;
  rating?: number;
}

export default function Home() {
  const [services, setServices] = useState<Service[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [servRes, testRes] = await Promise.all([
        fetch("/api/services"),
        fetch("/api/testimonials")
      ]);
      
      if (servRes.ok) setServices(await servRes.json());
      if (testRes.ok) setTestimonials(await testRes.json());
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <SEO />
      <div className="relative -mx-4 md:-mx-6">
        <HeroGeometric
          title1="Relate to our creative designs that"
          title2="are beyond your expectations"
          subtitle="Leading digital agency with solid design and development expertise."
        />
      </div>

      <ClientLogoCarousel />

      <section className="py-24 relative bg-gradient-to-b from-white to-gray-50">
        <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-violet-100/50 to-transparent" />
        <div className="container px-4 md:px-6 lg:px-12 relative z-10">
          <ScrollReveal variant="fadeUp" className="mb-16">
            <h2 className="font-serif text-4xl md:text-5xl font-medium text-gray-900 italic">What We're Good At</h2>
          </ScrollReveal>

          {loading ? (
            <div className="space-y-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-24 bg-gray-100 animate-pulse rounded-lg" />
              ))}
            </div>
          ) : services.length === 0 ? (
            <ScrollReveal variant="fadeUp">
              <div className="text-center py-12">
                <p className="text-gray-500">Services coming soon...</p>
              </div>
            </ScrollReveal>
          ) : (
            <div className="space-y-0">
              {services.slice(0, 4).map((service, index) => (
                <ScrollReveal key={service.id} variant="fadeUp" delay={index * 0.1}>
                  <motion.div 
                    className="group border-t border-gray-200 py-8 md:py-10"
                    whileHover={{ backgroundColor: "rgba(139, 92, 246, 0.02)" }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="grid grid-cols-12 gap-4 md:gap-8 items-start">
                      <div className="col-span-2 md:col-span-1">
                        <span className="text-sm text-gray-400 font-medium">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>
                      
                      <div className="col-span-10 md:col-span-3">
                        <h3 className="text-xl md:text-2xl font-semibold text-gray-900 group-hover:text-violet-600 transition-colors">
                          {service.title}
                        </h3>
                      </div>
                      
                      <div className="col-span-12 md:col-span-5 md:col-start-5">
                        <p className="text-gray-500 text-sm md:text-base leading-relaxed">
                          {service.description}
                        </p>
                      </div>
                      
                      <div className="col-span-12 md:col-span-3 flex justify-end items-center gap-4">
                        {index === 0 && service.imageUrl && (
                          <div className="hidden lg:block w-48 h-32 rounded-xl overflow-hidden shadow-lg">
                            <img 
                              src={service.imageUrl} 
                              alt={service.title}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          </div>
                        )}
                        <Link href="/services">
                          <motion.div
                            whileHover={{ scale: 1.1, x: 3 }}
                            whileTap={{ scale: 0.95 }}
                            className="w-12 h-12 rounded-full border border-gray-300 flex items-center justify-center hover:border-violet-500 hover:bg-violet-50 transition-colors cursor-pointer"
                          >
                            <ArrowRight className="w-5 h-5 text-gray-600 group-hover:text-violet-600 transition-colors" />
                          </motion.div>
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                </ScrollReveal>
              ))}
              <div className="border-t border-gray-200" />
            </div>
          )}
        </div>
      </section>

      <section className="py-24 relative">
        <div className="absolute inset-0 bg-[#030303]" />
        <div className="container px-4 md:px-6 relative z-10">
          <ScrollReveal variant="fadeUp" className="text-center max-w-2xl mx-auto mb-16">
            <motion.span 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              className="text-rose-400 font-medium tracking-wider text-sm uppercase mb-4 block"
            >
              Testimonials
            </motion.span>
            <h2 className="font-serif text-4xl font-medium mb-4 text-white">Client Stories</h2>
            <p className="text-white/60">
              Don't just take our word for it. Here's what our partners have to say about working with Lumina.
            </p>
          </ScrollReveal>

          {loading ? (
            <TestimonialSkeleton count={3} />
          ) : testimonials.length === 0 ? (
            <ScrollReveal variant="fadeUp">
              <div className="text-center py-12">
                <p className="text-white/50">Testimonials coming soon...</p>
              </div>
            </ScrollReveal>
          ) : (
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" staggerDelay={0.15}>
              {testimonials.map((testimonial) => (
                <StaggerItem key={testimonial.id}>
                  <motion.div 
                    whileHover={{ y: -5, scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                    className="bg-gradient-to-br from-white/[0.05] to-white/[0.02] p-8 rounded-3xl border border-white/[0.08] hover:border-rose-500/20 transition-all duration-300 h-full cursor-default"
                  >
                    <div className="flex gap-1 text-rose-400 mb-4">
                      {[...Array(testimonial.rating || 5)].map((_, j) => (
                        <motion.div
                          key={j}
                          initial={{ opacity: 0, scale: 0 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          transition={{ delay: j * 0.1 }}
                          viewport={{ once: true }}
                        >
                          <Star className="h-4 w-4 fill-current" />
                        </motion.div>
                      ))}
                    </div>
                    <p className="text-lg font-serif italic mb-6 text-white/80 leading-relaxed">"{testimonial.quote}"</p>
                    <div className="flex items-center gap-3">
                      {testimonial.avatarUrl ? (
                        <img 
                          src={testimonial.avatarUrl} 
                          alt={testimonial.name} 
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-white/10"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-500/30 to-indigo-500/30 flex items-center justify-center text-rose-400 font-bold ring-2 ring-white/10">
                          {testimonial.name.charAt(0)}
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-white">{testimonial.name}</div>
                        <div className="text-sm text-white/40">{testimonial.role}{testimonial.company && `, ${testimonial.company}`}</div>
                      </div>
                    </div>
                  </motion.div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </div>
      </section>

      <section className="py-24 relative overflow-hidden border-t border-white/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#030303] to-[#050505]" />
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-rose-500/10 rounded-full blur-3xl pointer-events-none"
        />
        <div className="container px-4 md:px-6 text-center relative z-10">
          <ScrollReveal variant="scale">
            <h2 className="font-serif text-4xl md:text-5xl font-medium mb-6 text-white">Ready to Elevate Your Brand?</h2>
            <p className="text-lg text-white/60 max-w-2xl mx-auto mb-10">
              Let's create something extraordinary together. Contact us today for a free consultation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contact">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button size="lg" className="rounded-full px-10 h-14 text-lg bg-[#009688] hover:bg-[#00796b] shadow-xl shadow-[#009688]/20 hover:shadow-[#009688]/40 transition-shadow">
                    Get Started Today
                  </Button>
                </motion.div>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </Layout>
  );
}
