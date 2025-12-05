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
          badge="Premium Creative Agency"
          title1="We Craft Digital"
          title2="Masterpieces."
        />
        <div className="absolute bottom-0 left-0 right-0 z-20 translate-y-1/2">
          <div className="container px-4 md:px-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <Link href="/contact">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button size="lg" className="rounded-full px-8 h-12 text-base bg-[#009688] hover:bg-[#00796b] shadow-xl shadow-[#009688]/20 hover:shadow-[#009688]/30 transition-all">
                    Start Your Project <ArrowRight className="ml-2" size={18} />
                  </Button>
                </motion.div>
              </Link>
              <Link href="/portfolio">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button variant="outline" size="lg" className="rounded-full px-8 h-12 text-base bg-white/50 backdrop-blur-sm border-white/60 hover:bg-white/80">
                    View Portfolio
                  </Button>
                </motion.div>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="h-20 md:h-24" />

      <ClientLogoCarousel />

      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-[#030303] to-[#050505]" />
        <div className="container px-4 md:px-6 relative z-10">
          <ScrollReveal variant="fadeUp" className="text-center max-w-2xl mx-auto mb-16">
            <motion.span 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              className="text-rose-400 font-medium tracking-wider text-sm uppercase mb-4 block"
            >
              Our Expertise
            </motion.span>
            <h2 className="font-serif text-4xl font-medium mb-4 text-white">What We Do Best</h2>
            <p className="text-white/60">
              We offer a comprehensive suite of creative services designed to help your business thrive in the digital landscape.
            </p>
          </ScrollReveal>

          {loading ? (
            <CardSkeleton count={3} />
          ) : services.length === 0 ? (
            <ScrollReveal variant="fadeUp">
              <div className="text-center py-12">
                <p className="text-white/50">Services coming soon...</p>
              </div>
            </ScrollReveal>
          ) : (
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" staggerDelay={0.15}>
              {services.slice(0, 6).map((service) => (
                <StaggerItem key={service.id}>
                  <motion.div 
                    whileHover={{ y: -8, scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card className="overflow-hidden border-white/[0.08] shadow-lg shadow-black/20 hover:shadow-xl hover:shadow-rose-500/10 transition-all duration-300 bg-white/[0.03] backdrop-blur-sm h-full group cursor-default">
                      {service.imageUrl && (
                        <div className="h-48 overflow-hidden relative">
                          <img 
                            src={service.imageUrl} 
                            alt={service.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#030303] to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                        </div>
                      )}
                      <CardContent className="p-8">
                        <h3 className="font-serif text-2xl font-medium mb-3 text-white group-hover:text-rose-300 transition-colors">{service.title}</h3>
                        <p className="text-white/60 mb-6 leading-relaxed line-clamp-3">
                          {service.description}
                        </p>
                        <Link href="/services">
                          <motion.span 
                            whileHover={{ x: 5 }} 
                            className="inline-flex items-center text-white font-medium hover:text-rose-300 transition-colors cursor-pointer"
                          >
                            Learn More <ArrowRight className="ml-2 h-4 w-4" />
                          </motion.span>
                        </Link>
                      </CardContent>
                    </Card>
                  </motion.div>
                </StaggerItem>
              ))}
            </StaggerContainer>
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
