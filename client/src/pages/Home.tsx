import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Layout } from "@/components/layout/Layout";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Link } from "wouter";
import heroBg from "@assets/generated_images/hero_background_with_smooth_flowing_silk_shapes_in_pastel_beige_and_sage.png";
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
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-10 pb-20">
        <div className="absolute inset-0 -z-10">
          <img 
            src={heroBg} 
            alt="Abstract Background" 
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-white/80 mix-blend-overlay" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>

        <div className="container px-4 md:px-6 relative z-10">
          <motion.div 
            initial="initial"
            animate="animate"
            variants={staggerContainer}
            className="max-w-3xl mx-auto text-center space-y-6"
          >
            <motion.div variants={fadeIn}>
              <span className="inline-block px-4 py-1.5 rounded-full bg-white/60 backdrop-blur-md border border-white/40 text-sm font-medium text-primary/80 shadow-sm mb-4">
                Elevating Digital Experiences
              </span>
            </motion.div>
            
            <motion.h1 variants={fadeIn} className="font-serif text-5xl md:text-7xl font-medium tracking-tight text-foreground leading-[1.1]">
              We Craft Digital <br />
              <span className="italic text-primary/90">Masterpieces.</span>
            </motion.h1>
            
            <motion.p variants={fadeIn} className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Lumina is a full-service creative agency specializing in web development, graphic design, and video editing. We turn your vision into reality.
            </motion.p>
            
            <motion.div variants={fadeIn} className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link href="/contact">
                <Button size="lg" className="rounded-full px-8 h-12 text-base shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-1">
                  Start Your Project
                </Button>
              </Link>
              <Link href="/portfolio">
                <Button variant="outline" size="lg" className="rounded-full px-8 h-12 text-base bg-white/50 backdrop-blur-sm border-white/60 hover:bg-white/80">
                  View Portfolio
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-24 bg-secondary/30">
        <div className="container px-4 md:px-6">
          <ScrollReveal variant="fadeUp" className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-serif text-4xl font-medium mb-4">Our Expertise</h2>
            <p className="text-muted-foreground">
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
                <Card className="overflow-hidden border-none shadow-lg shadow-black/5 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 bg-white h-full group">
                  <div className="h-48 overflow-hidden relative">
                    <img 
                      src={service.img} 
                      alt={service.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                  <CardContent className="p-8">
                    <h3 className="font-serif text-2xl font-medium mb-3 group-hover:text-primary transition-colors">{service.title}</h3>
                    <p className="text-muted-foreground mb-6 leading-relaxed">
                      {service.desc}
                    </p>
                    <Link href={service.link}>
                      <motion.div whileHover={{ x: 5 }} className="inline-flex items-center text-primary font-medium hover:underline underline-offset-4 cursor-pointer">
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
      <section className="py-24">
        <div className="container px-4 md:px-6">
          <ScrollReveal variant="fadeUp" className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-serif text-4xl font-medium mb-4">Client Stories</h2>
            <p className="text-muted-foreground">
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
                <div className="bg-gradient-to-br from-secondary/30 to-secondary/10 p-8 rounded-3xl border border-border/50 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 h-full">
                  <div className="flex gap-1 text-primary mb-4">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-lg font-serif italic mb-6 text-foreground/80">"{testimonial.quote}"</p>
                  <div>
                    <div className="font-bold text-foreground">{testimonial.author}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-primary/10 via-secondary/30 to-primary/10 relative overflow-hidden border-t border-secondary/30">
        <div className="container px-4 md:px-6 text-center relative z-10">
          <ScrollReveal variant="scale">
            <h2 className="font-serif text-4xl md:text-5xl font-medium mb-6">Ready to Elevate Your Brand?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
              Let's create something extraordinary together. Contact us today for a free consultation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/contact">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button size="lg" className="rounded-full px-10 h-14 text-lg shadow-xl shadow-primary/20 hover:shadow-primary/30">
                    Get a Quote <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </motion.div>
              </Link>
              <Link href="/portfolio">
                <Button variant="outline" size="lg" className="rounded-full px-10 h-14 text-lg">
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
          className="absolute top-0 left-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" 
        />
        <motion.div 
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-0 right-0 w-96 h-96 bg-accent/40 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" 
        />
      </section>
    </Layout>
  );
}
