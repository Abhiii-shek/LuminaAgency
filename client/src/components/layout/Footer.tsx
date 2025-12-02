import { Link } from "wouter";
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#030303] border-t border-white/[0.08] pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="space-y-4">
            <Link href="/" className="font-serif text-2xl font-medium tracking-tight text-white block mb-4">
              Lumina.
            </Link>
            <p className="text-white/60 text-sm leading-relaxed max-w-xs">
              Elevating brands through thoughtful design, robust development, and compelling storytelling.
            </p>
            <div className="flex gap-4 pt-2">
              <a href="#" className="text-white/60 hover:text-white transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-white/60 hover:text-white transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-white/60 hover:text-white transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-white/60 hover:text-white transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-serif text-lg font-medium mb-6 text-white">Services</h4>
            <ul className="space-y-3 text-sm text-white/60">
              <li>
                <Link href="/services" className="hover:text-white transition-colors">Web Development</Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition-colors">Graphic Design</Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition-colors">Video Editing</Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition-colors">Branding</Link>
              </li>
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
                <Link href="/blog" className="hover:text-white transition-colors">Blog</Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg font-medium mb-6 text-white">Contact</h4>
            <ul className="space-y-4 text-sm text-white/60">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                <span>123 Creative Ave, Design District<br />New York, NY 10012</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-rose-500 shrink-0" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-rose-500 shrink-0" />
                <span>hello@lumina.agency</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/[0.08] pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-white/40">
          <p>&copy; {new Date().getFullYear()} Lumina Agency. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <Link href="/admin"><a className="hover:text-white transition-colors">Admin Login</a></Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
