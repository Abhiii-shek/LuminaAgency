import { Layout } from "@/components/layout/Layout";
import { useWebsiteImages } from "@/hooks/useWebsiteImages";
import { motion } from "framer-motion";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ScrollReveal";
import { SEO } from "@/components/SEO";

export default function About() {
  const { images } = useWebsiteImages();
  
  const team = [
    { name: "Alex Rivera", role: "Creative Director", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop" },
    { name: "Sarah Chen", role: "Lead Developer", img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=400&auto=format&fit=crop" },
    { name: "Michael Ross", role: "Video Specialist", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop" },
  ];

  const stats = [
    { value: "150+", label: "Projects Completed" },
    { value: "50+", label: "Happy Clients" },
    { value: "5+", label: "Years Experience" },
    { value: "99%", label: "Client Satisfaction" },
  ];
  
  return (
    <Layout>
      <SEO 
        title="About Us" 
        description="Learn about Lumina Creative Agency - our mission, team, and passion for crafting exceptional digital experiences." 
      />
      <section className="pt-20 pb-12 md:pt-32 md:pb-20 container px-4 md:px-6 relative">
        <div className="flex flex-col md:flex-row gap-12 items-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="w-full md:w-1/2"
          >
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-rose-400 font-medium tracking-wider text-sm uppercase mb-4 block"
            >
              About Us
            </motion.span>
            <h1 className="font-serif text-4xl md:text-6xl font-medium leading-tight mb-6 text-white">
              We create with{" "}
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="italic text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-rose-300"
              >
                purpose
              </motion.span>{" "}
              and passion.
            </h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-xl md:text-2xl text-white/80 leading-relaxed mb-8 font-medium"
            >
              Founded in 2023, Lumina was born from a desire to bring clarity and elegance to the digital chaos. We are a team of thinkers, makers, and dreamers dedicated to crafting exceptional digital experiences.
            </motion.p>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-lg md:text-xl text-white/70 leading-relaxed"
            >
              Our mission is simple: to help brands find their voice and tell their story through compelling design and technology. We believe that good design is not just about how things look, but how they work and how they make people feel.
            </motion.p>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="w-full md:w-1/2"
          >
            <div className="relative">
              <motion.div 
                animate={{ 
                  scale: [1, 1.1, 1],
                  opacity: [0.3, 0.5, 0.3]
                }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -top-6 -left-6 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl -z-10" 
              />
              <motion.div 
                animate={{ 
                  scale: [1, 1.2, 1],
                  opacity: [0.3, 0.5, 0.3]
                }}
                transition={{ duration: 5, repeat: Infinity, delay: 1 }}
                className="absolute -bottom-6 -right-6 w-40 h-40 bg-rose-500/20 rounded-full blur-2xl -z-10" 
              />
              <motion.img 
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
                src={images["about-page"]} 
                alt="Office Interior" 
                className="rounded-3xl shadow-2xl shadow-black/40 border border-white/[0.08] w-full aspect-[4/3] object-cover"
              />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-16 relative border-y border-white/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 via-transparent to-rose-500/5" />
        <div className="container px-4 md:px-6 relative z-10">
          <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <StaggerItem key={stat.label} className="text-center">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="cursor-default"
                >
                  <div className="font-serif text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60 mb-2">
                    {stat.value}
                  </div>
                  <div className="text-white/50 text-sm uppercase tracking-wider">
                    {stat.label}
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <section className="py-20 relative">
        <div className="absolute inset-0 bg-[#030303]" />
        <div className="container px-4 md:px-6 relative z-10">
          <ScrollReveal variant="fadeUp" className="text-center mb-16">
            <h2 className="font-serif text-4xl font-medium mb-4 text-white">Meet the Team</h2>
            <p className="text-white/60 max-w-lg mx-auto">The creative minds behind Lumina, dedicated to bringing your vision to life.</p>
          </ScrollReveal>
          
          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {team.map((member) => (
              <StaggerItem key={member.name}>
                <motion.div 
                  whileHover={{ y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="text-center group cursor-default"
                >
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    className="w-48 h-48 mx-auto rounded-full overflow-hidden mb-6 shadow-xl shadow-black/40 border-2 border-white/[0.08] relative"
                  >
                    <img 
                      src={member.img} 
                      alt={member.name} 
                      className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110 grayscale group-hover:grayscale-0"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-rose-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </motion.div>
                  <h3 className="font-serif text-xl font-medium text-white group-hover:text-white transition-colors">{member.name}</h3>
                  <p className="text-rose-400 text-sm font-medium">{member.role}</p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <section className="py-20 relative border-t border-white/[0.08]">
        <div className="container px-4 md:px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <ScrollReveal variant="scale">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-3xl p-12 border border-white/[0.08] shadow-xl shadow-black/20"
              >
                <h2 className="font-serif text-3xl md:text-4xl font-medium mb-6 text-white">
                  Ready to work together?
                </h2>
                <p className="text-white/60 mb-8 text-lg">
                  Let's create something extraordinary. We're always excited to take on new challenges and bring fresh ideas to life.
                </p>
                <motion.a
                  href="/contact"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-flex items-center justify-center rounded-full px-8 h-12 bg-[#110a29] hover:bg-[#1a1040] text-white font-medium border-2 border-[#110a29] hover:border-[#3d2a6d] shadow-lg shadow-[#110a29]/30 hover:shadow-[#110a29]/50 transition-all duration-300"
                >
                  Start a Project
                </motion.a>
              </motion.div>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </Layout>
  );
}
