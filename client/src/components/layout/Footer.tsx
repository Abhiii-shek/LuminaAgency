import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin, ArrowUpRight, Heart } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";

interface Service {
  id: string;
  title: string;
}

export function Footer() {
  const { get } = useSiteContent();
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const response = await fetch("/api/services");
      if (response.ok) {
        setServices(await response.json());
      }
    } catch (error) {
      console.error("Failed to load services:", error);
    }
  };

  const facebookUrl = get("footer-facebook");
  const twitterUrl = get("footer-twitter");
  const instagramUrl = get("footer-instagram");
  const linkedinUrl = get("footer-linkedin");

  const socialLinks = [
    { url: facebookUrl, icon: Facebook, label: "Facebook" },
    { url: twitterUrl, icon: Twitter, label: "Twitter" },
    { url: instagramUrl, icon: Instagram, label: "Instagram" },
    { url: linkedinUrl, icon: Linkedin, label: "LinkedIn" },
  ].filter(link => link.url);

  const companyLinks = [
    { href: "/about", label: "About Us" },
    { href: "/portfolio", label: "Portfolio" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <footer className="relative border-t border-white/[0.08] pt-10 sm:pt-16 pb-6 sm:pb-8 overflow-hidden">
      <div className="absolute inset-0">
        <img 
          src="/attached_assets/ChatGPT_Image_Dec_7,_2025,_12_15_30_AM_1765047314033.png" 
          alt="Footer background"
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 md:gap-12 mb-8 sm:mb-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="space-y-3 sm:space-y-4"
          >
            <Link href="/">
              <motion.span 
                whileHover={{ scale: 1.02 }}
                className="font-serif text-xl sm:text-2xl font-medium tracking-tight text-white block mb-3 sm:mb-4 cursor-pointer inline-block"
              >
                {get("footer-company-name", "Lumina")}.
              </motion.span>
            </Link>
            <p className="text-white/60 text-xs sm:text-sm leading-relaxed max-w-xs">
              {get("footer-description", "Elevating brands through thoughtful design, robust development, and compelling storytelling.")}
            </p>
            <div className="flex gap-2 sm:gap-3 pt-1 sm:pt-2">
              {socialLinks.length > 0 ? (
                socialLinks.map((social, i) => (
                  <motion.a 
                    key={social.label}
                    href={social.url!}
                    target="_blank" 
                    rel="noopener noreferrer" 
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-white/60 hover:text-white hover:bg-white/[0.1] hover:border-rose-500/30 transition-all"
                    aria-label={social.label}
                  >
                    <social.icon className="h-3 w-3 sm:h-4 sm:w-4" />
                  </motion.a>
                ))
              ) : (
                <span className="text-white/40 text-xs sm:text-sm">Add social links in admin</span>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h4 className="font-serif text-base sm:text-lg font-medium mb-4 sm:mb-6 text-white">Services</h4>
            <ul className="space-y-2 sm:space-y-3 text-xs sm:text-sm">
              {services.length > 0 ? (
                services.slice(0, 5).map((service, i) => (
                  <motion.li 
                    key={service.id}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link href="/services">
                      <motion.span 
                        whileHover={{ x: 3, color: "#fff" }}
                        className="text-white/60 hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1 group"
                      >
                        {service.title}
                        <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </motion.span>
                    </Link>
                  </motion.li>
                ))
              ) : (
                <li>
                  <Link href="/services" className="text-white/60 hover:text-white transition-colors">Our Services</Link>
                </li>
              )}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h4 className="font-serif text-base sm:text-lg font-medium mb-4 sm:mb-6 text-white">Company</h4>
            <ul className="space-y-2 sm:space-y-3 text-xs sm:text-sm">
              {companyLinks.map((link, i) => (
                <motion.li 
                  key={link.href}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link href={link.href}>
                    <motion.span 
                      whileHover={{ x: 3, color: "#fff" }}
                      className="text-white/60 hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1 group"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </motion.span>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className=""
          >
            <h4 className="font-serif text-base sm:text-lg font-medium mb-4 sm:mb-6 text-white">Contact</h4>
            <ul className="space-y-3 sm:space-y-4 text-xs sm:text-sm text-white/60">
              {get("contact-address") && (
                <motion.li 
                  whileHover={{ x: 3 }}
                  className="flex items-start gap-2 sm:gap-3 group cursor-default"
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-rose-500/10 flex items-center justify-center shrink-0 group-hover:bg-rose-500/20 transition-colors">
                    <MapPin className="h-3 w-3 sm:h-4 sm:w-4 text-rose-400" />
                  </div>
                  <span className="group-hover:text-white transition-colors whitespace-pre-line">{get("contact-address")}</span>
                </motion.li>
              )}
              {get("contact-phone") && (
                <motion.li 
                  whileHover={{ x: 3 }}
                  className="flex items-center gap-2 sm:gap-3 group"
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-rose-500/10 flex items-center justify-center shrink-0 group-hover:bg-rose-500/20 transition-colors">
                    <Phone className="h-3 w-3 sm:h-4 sm:w-4 text-rose-400" />
                  </div>
                  <a href={`tel:${get("contact-phone")}`} className="group-hover:text-white transition-colors">
                    {get("contact-phone")}
                  </a>
                </motion.li>
              )}
              {get("contact-email") && (
                <motion.li 
                  whileHover={{ x: 3 }}
                  className="flex items-center gap-2 sm:gap-3 group"
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-rose-500/10 flex items-center justify-center shrink-0 group-hover:bg-rose-500/20 transition-colors">
                    <Mail className="h-3 w-3 sm:h-4 sm:w-4 text-rose-400" />
                  </div>
                  <a href={`mailto:${get("contact-email")}`} className="group-hover:text-white transition-colors break-all">
                    {get("contact-email")}
                  </a>
                </motion.li>
              )}
            </ul>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="border-t border-white/[0.08] pt-6 sm:pt-8 flex flex-col md:flex-row justify-between items-center gap-3 sm:gap-4 text-xs sm:text-sm text-white/40"
        >
          <p className="flex items-center gap-1 text-center">
            {get("footer-copyright", `© ${new Date().getFullYear()} Lumina Agency.`)} 
            <span className="hidden sm:inline">Made with</span>
            <Heart className="h-3 w-3 text-rose-500 fill-rose-500 hidden sm:inline" />
          </p>
          <div className="flex gap-4 sm:gap-6">
            <Link href="/admin">
              <motion.span 
                whileHover={{ color: "#fff" }}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Admin
              </motion.span>
            </Link>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
