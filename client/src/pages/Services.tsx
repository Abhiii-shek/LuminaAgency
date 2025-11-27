import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Layout } from "@/components/layout/Layout";
import { Link } from "wouter";
import webDevImg from "@assets/generated_images/abstract_3d_glass_spheres_representing_web_development.png";
import graphicImg from "@assets/generated_images/abstract_floating_paper_shapes_for_graphic_design.png";
import videoImg from "@assets/generated_images/abstract_motion_lines_for_video_editing_service.png";

export default function Services() {
  const services = [
    {
      id: "web-dev",
      title: "Website Development",
      description: "Custom, high-performance websites tailored to your business needs.",
      image: webDevImg,
      features: [
        "Responsive Design",
        "SEO Optimization",
        "CMS Integration",
        "E-commerce Solutions",
        "Performance Tuning",
        "Ongoing Maintenance"
      ],
      price: "Starting at $1,500"
    },
    {
      id: "graphic-design",
      title: "Graphic Design",
      description: "Visual storytelling that captures your brand's essence and values.",
      image: graphicImg,
      features: [
        "Logo & Branding",
        "Marketing Materials",
        "Social Media Assets",
        "Packaging Design",
        "UI/UX Design",
        "Print Collateral"
      ],
      price: "Starting at $800"
    },
    {
      id: "video-editing",
      title: "Video Editing",
      description: "Cinematic editing that brings your footage to life.",
      image: videoImg,
      features: [
        "Commercial Editing",
        "Motion Graphics",
        "Color Grading",
        "Sound Design",
        "Social Media Reels",
        "Corporate Videos"
      ],
      price: "Starting at $500"
    }
  ];

  return (
    <Layout>
      <div className="bg-secondary/30 py-20">
        <div className="container px-4 md:px-6 text-center">
          <h1 className="font-serif text-5xl font-medium mb-4">Our Services</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            We provide a comprehensive range of creative solutions to help your business grow.
          </p>
        </div>
      </div>

      <div className="container px-4 md:px-6 py-20 space-y-20">
        {services.map((service, index) => (
          <motion.div
            key={service.id}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
            className={`flex flex-col ${index % 2 === 1 ? 'md:flex-row-reverse' : 'md:flex-row'} gap-12 items-center`}
          >
            <div className="w-full md:w-1/2">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-black/5 aspect-[4/3]">
                <img 
                  src={service.image} 
                  alt={service.title} 
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            </div>
            
            <div className="w-full md:w-1/2 space-y-6">
              <h2 className="font-serif text-4xl font-medium text-foreground">{service.title}</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {service.description}
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {service.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-2">
                    <div className="bg-primary/10 p-1 rounded-full text-primary">
                      <Check className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-medium text-foreground/80">{feature}</span>
                  </div>
                ))}
              </div>
              
              <div className="pt-6 flex items-center gap-6">
                <div className="text-xl font-serif font-medium text-primary">
                  {service.price}
                </div>
                <Link href="/contact">
                  <Button className="rounded-full px-8">
                    Book Now
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      
      {/* FAQ Section */}
      <section className="bg-muted/30 py-20">
        <div className="container px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-medium mb-4">Frequently Asked Questions</h2>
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
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-border/40">
                <h3 className="font-medium text-lg mb-2">{faq.q}</h3>
                <p className="text-muted-foreground">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
