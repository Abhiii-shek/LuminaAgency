import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Layout } from "@/components/layout/Layout";
import { ScrollReveal } from "@/components/ScrollReveal";
import { HeroGeometric } from "@/components/ui/shape-landing-hero";
import { Link } from "wouter";
import webDevImg from "@assets/generated_images/abstract_3d_glass_spheres_representing_web_development.png";
import graphicImg from "@assets/generated_images/abstract_floating_paper_shapes_for_graphic_design.png";
import videoImg from "@assets/generated_images/abstract_motion_lines_for_video_editing_service.png";

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function Home() {
  return (
    <Layout>
      {/* Hero Section - Shape Landing Hero */}
      <div className="relative -mx-4 md:-mx-6">
        <HeroGeometric
          badge="Premium Creative Agency"
          title1="We Craft Digital"
          title2="Masterpieces."
        />
        <div className="absolute bottom-0 left-0 right-0 z-20 translate-y-1/2">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/contact">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button size="lg" className="rounded-full px-8 h-12 text-base shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all">
                    Start Your Project <ArrowRight className="ml-2" size={18} />
                  </Button>
                </motion.div>
              </Link>
              <Link href="/portfolio">
                <Button variant="outline" size="lg" className="rounded-full px-8 h-12 text-base bg-white/50 backdrop-blur-sm border-white/60 hover:bg-white/80">
                  View Portfolio
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="h-20 md:h-24" />

      {/* Services Section */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-[#030303] to-[#050505]" />
        <div className="container px-4 md:px-6 relative z-10">
          <ScrollReveal variant="fadeUp" className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-serif text-4xl font-medium mb-4 text-white">Our Expertise</h2>
            <p className="text-white/60">
              We offer a comprehensive suite of creative services designed to help your business thrive in the digital landscape.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Web Development",
                desc: "Custom, responsive websites built with modern technologies to convert visitors into customers.",
                img: webDevImg,
                link: "/services"
              },
              {
                title: "Graphic Design",
                desc: "Stunning visual identities, marketing materials, and UI designs that capture your brand's essence.",
                img: graphicImg,
                link: "/services"
              },
              {
                title: "Video Editing",
                desc: "Professional video editing and motion graphics to tell your story and engage your audience.",
                img: videoImg,
                link: "/services"
              }
            ].map((service, i) => (
              <ScrollReveal key={i} variant="fadeUp" delay={i * 0.15}>
                <Card className="overflow-hidden border-white/[0.08] shadow-lg shadow-black/20 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 bg-white/[0.03] backdrop-blur-sm h-full group">
                  <div className="h-48 overflow-hidden relative">
                    <img 
                      src={service.img} 
                      alt={service.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#030303] to-transparent opacity-60" />
                  </div>
                  <CardContent className="p-8">
                    <h3 className="font-serif text-2xl font-medium mb-3 text-white group-hover:text-rose-300 transition-colors">{service.title}</h3>
                    <p className="text-white/60 mb-6 leading-relaxed">
                      {service.desc}
                    </p>
                    <Link href={service.link}>
                      <motion.div whileHover={{ x: 5 }} className="inline-flex items-center text-white font-medium hover:text-rose-300 transition-colors cursor-pointer">
                        Learn More <ArrowRight className="ml-2 h-4 w-4" />
                      </motion.div>
                    </Link>
                  </CardContent>
                </Card>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-[#030303]" />
        <div className="container px-4 md:px-6 relative z-10">
          <ScrollReveal variant="fadeUp" className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-serif text-4xl font-medium mb-4 text-white">Client Stories</h2>
            <p className="text-white/60">
              Don't just take our word for it. Here's what our partners have to say about working with Lumina.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                quote: "Lumina transformed our online presence completely. The attention to detail and design aesthetic is unmatched.",
                author: "Sarah Jenkins",
                role: "CEO, Bloom & Co."
              },
              {
                quote: "Professional, creative, and incredibly easy to work with. They understood our brand vision perfectly.",
                author: "Marcus Chen",
                role: "Director, TechFlow"
              },
              {
                quote: "The video content they produced for our campaign went viral. Highly recommend their editing services.",
                author: "Elena Rodriguez",
                role: "Marketing Lead, Aura"
              }
            ].map((testimonial, i) => (
              <ScrollReveal key={i} variant="scale" delay={i * 0.15}>
                <div className="bg-white/[0.03] p-8 rounded-3xl border border-white/[0.08] hover:bg-white/[0.05] transition-all duration-300 hover:-translate-y-1 h-full">
                  <div className="flex gap-1 text-rose-400 mb-4">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-lg font-serif italic mb-6 text-white/80">"{testimonial.quote}"</p>
                  <div>
                    <div className="font-bold text-white">{testimonial.author}</div>
                    <div className="text-sm text-white/40">{testimonial.role}</div>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden border-t border-white/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#030303] to-[#050505]" />
        <div className="container px-4 md:px-6 text-center relative z-10">
          <ScrollReveal variant="scale">
            <h2 className="font-serif text-4xl md:text-5xl font-medium mb-6 text-white">Ready to Elevate Your Brand?</h2>
            <p className="text-lg text-white/60 max-w-2xl mx-auto mb-10">
              Let's create something extraordinary together. Contact us today for a free consultation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/contact">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button size="lg" className="rounded-full px-10 h-14 text-lg shadow-[0_0_20px_-5px_rgba(244,63,94,0.4)] hover:shadow-[0_0_25px_-5px_rgba(244,63,94,0.6)] bg-gradient-to-r from-indigo-500 to-rose-500 border-0 text-white">
                    Get a Quote <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </motion.div>
              </Link>
              <Link href="/portfolio">
                <Button variant="outline" size="lg" className="rounded-full px-10 h-14 text-lg border-white/20 text-white hover:bg-white/10 hover:text-white">
                  View Our Work
                </Button>
              </Link>
            </div>
          </ScrollReveal>
        </div>
        {/* Decorative elements */}
        <motion.div 
          animate={{ y: [0, 20, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-0 left-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" 
        />
        <motion.div 
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-0 right-0 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" 
        />
      </section>
    </Layout>
  );
}
