import { Layout } from "@/components/layout/Layout";
import { useWebsiteImages } from "@/hooks/useWebsiteImages";
import { motion } from "framer-motion";

export default function About() {
  const { images } = useWebsiteImages();
  
  return (
    <Layout>
      <section className="pt-20 pb-12 md:pt-32 md:pb-20 container px-4 md:px-6 relative">
        <div className="flex flex-col md:flex-row gap-12 items-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full md:w-1/2"
          >
            <span className="text-rose-400 font-medium tracking-wider text-sm uppercase mb-4 block">About Us</span>
            <h1 className="font-serif text-4xl md:text-6xl font-medium leading-tight mb-6 text-white">
              We create with <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-rose-300">purpose</span> and passion.
            </h1>
            <p className="text-lg text-white/60 leading-relaxed mb-6">
              Founded in 2023, Lumina was born from a desire to bring clarity and elegance to the digital chaos. We are a team of thinkers, makers, and dreamers dedicated to crafting exceptional digital experiences.
            </p>
            <p className="text-lg text-white/60 leading-relaxed">
              Our mission is simple: to help brands find their voice and tell their story through compelling design and technology. We believe that good design is not just about how things look, but how they work and how they make people feel.
            </p>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="w-full md:w-1/2"
          >
            <div className="relative">
              <div className="absolute -top-4 -left-4 w-24 h-24 bg-indigo-500/10 rounded-full -z-10" />
              <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-rose-500/10 rounded-full -z-10" />
              <img 
                src={images["about-page"]} 
                alt="Office Interior" 
                className="rounded-2xl shadow-2xl shadow-black/40 border border-white/[0.08] w-full aspect-[4/3] object-cover opacity-90"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 relative border-t border-white/[0.08]">
        <div className="absolute inset-0 bg-[#030303]" />
        <div className="container px-4 md:px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl font-medium mb-4 text-white">Meet the Team</h2>
            <p className="text-white/60">The creative minds behind Lumina.</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {[
              { name: "Alex Rivera", role: "Creative Director", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop" },
              { name: "Sarah Chen", role: "Lead Developer", img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=400&auto=format&fit=crop" },
              { name: "Michael Ross", role: "Video Specialist", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop" },
            ].map((member, i) => (
              <div key={i} className="text-center group">
                <div className="w-48 h-48 mx-auto rounded-full overflow-hidden mb-6 shadow-lg shadow-black/40 border-2 border-white/[0.05]">
                  <img 
                    src={member.img} 
                    alt={member.name} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 grayscale group-hover:grayscale-0"
                  />
                </div>
                <h3 className="font-serif text-xl font-medium text-white">{member.name}</h3>
                <p className="text-rose-400 text-sm font-medium">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
