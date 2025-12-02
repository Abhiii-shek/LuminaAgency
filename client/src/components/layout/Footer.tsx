import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from "lucide-react";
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

  return (
    <footer className="bg-[#030303] border-t border-white/[0.08] pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="space-y-4">
            <Link href="/" className="font-serif text-2xl font-medium tracking-tight text-white block mb-4">
              {get("footer-company-name", "Lumina")}.
            </Link>
            <p className="text-white/60 text-sm leading-relaxed max-w-xs">
              {get("footer-description", "Elevating brands through thoughtful design, robust development, and compelling storytelling.")}
            </p>
            <div className="flex gap-4 pt-2">
              {facebookUrl && (
                <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-white transition-colors">
                  <Facebook className="h-5 w-5" />
                </a>
              )}
              {twitterUrl && (
                <a href={twitterUrl} target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-white transition-colors">
                  <Twitter className="h-5 w-5" />
                </a>
              )}
              {instagramUrl && (
                <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-white transition-colors">
                  <Instagram className="h-5 w-5" />
                </a>
              )}
              {linkedinUrl && (
                <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-white transition-colors">
                  <Linkedin className="h-5 w-5" />
                </a>
              )}
              {!facebookUrl && !twitterUrl && !instagramUrl && !linkedinUrl && (
                <span className="text-white/40 text-sm">Add social links in admin</span>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-serif text-lg font-medium mb-6 text-white">Services</h4>
            <ul className="space-y-3 text-sm text-white/60">
              {services.length > 0 ? (
                services.slice(0, 5).map((service) => (
                  <li key={service.id}>
                    <Link href="/services" className="hover:text-white transition-colors">{service.title}</Link>
                  </li>
                ))
              ) : (
                <>
                  <li>
                    <Link href="/services" className="hover:text-white transition-colors">Our Services</Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg font-medium mb-6 text-white">Company</h4>
            <ul className="space-y-3 text-sm text-white/60">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">About Us</Link>
              </li>
              <li>
                <Link href="/portfolio" className="hover:text-white transition-colors">Portfolio</Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg font-medium mb-6 text-white">Contact</h4>
            <ul className="space-y-4 text-sm text-white/60">
              {get("contact-address") && (
                <li className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                  <span>{get("contact-address")}</span>
                </li>
              )}
              {get("contact-phone") && (
                <li className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-rose-500 shrink-0" />
                  <a href={`tel:${get("contact-phone")}`} className="hover:text-white transition-colors">
                    {get("contact-phone")}
                  </a>
                </li>
              )}
              {get("contact-email") && (
                <li className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-rose-500 shrink-0" />
                  <a href={`mailto:${get("contact-email")}`} className="hover:text-white transition-colors">
                    {get("contact-email")}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/[0.08] pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-white/40">
          <p>{get("footer-copyright", `© ${new Date().getFullYear()} Lumina Agency. All rights reserved.`)}</p>
          <div className="flex gap-6">
            <Link href="/admin" className="hover:text-white transition-colors">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
