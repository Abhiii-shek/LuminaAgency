import { Layout } from "@/components/layout/Layout";
import { ScrollReveal } from "@/components/ScrollReveal";
import { DynamicFrameLayout } from "@/components/ui/dynamic-frame-layout";

// Placeholder frame decorations
const cornerSVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cpath fill='%23fff' d='M0 0h32v4H4v28H0z'/%3E%3C/svg%3E";
const edgeHorizontalSVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cline x1='0' y1='32' x2='64' y2='32' stroke='%23fff' stroke-width='4'/%3E%3C/svg%3E";
const edgeVerticalSVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cline x1='32' y1='0' x2='32' y2='64' stroke='%23fff' stroke-width='4'/%3E%3C/svg%3E";

export default function Portfolio() {
  // Portfolio frames with dynamic layout positions
  const portfolioFrames: any[] = [
    {
      id: 1,
      video: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=1000&auto=format&fit=crop",
      defaultPos: { x: 0, y: 0, w: 4, h: 4 },
      corner: cornerSVG,
      edgeHorizontal: edgeHorizontalSVG,
      edgeVertical: edgeVerticalSVG,
      mediaSize: 1,
      borderThickness: 8,
      borderSize: 95,
      isHovered: false,
    },
    {
      id: 2,
      video: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1000&auto=format&fit=crop",
      defaultPos: { x: 4, y: 0, w: 4, h: 4 },
      corner: cornerSVG,
      edgeHorizontal: edgeHorizontalSVG,
      edgeVertical: edgeVerticalSVG,
      mediaSize: 1,
      borderThickness: 8,
      borderSize: 95,
      isHovered: false,
    },
    {
      id: 3,
      video: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1000&auto=format&fit=crop",
      defaultPos: { x: 8, y: 0, w: 4, h: 4 },
      corner: cornerSVG,
      edgeHorizontal: edgeHorizontalSVG,
      edgeVertical: edgeVerticalSVG,
      mediaSize: 1,
      borderThickness: 8,
      borderSize: 95,
      isHovered: false,
    },
    {
      id: 4,
      video: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=1000&auto=format&fit=crop",
      defaultPos: { x: 0, y: 4, w: 4, h: 4 },
      corner: cornerSVG,
      edgeHorizontal: edgeHorizontalSVG,
      edgeVertical: edgeVerticalSVG,
      mediaSize: 1,
      borderThickness: 8,
      borderSize: 95,
      isHovered: false,
    },
    {
      id: 5,
      video: "https://images.unsplash.com/photo-1598679847173-9a6bb83b94ae?q=80&w=1000&auto=format&fit=crop",
      defaultPos: { x: 4, y: 4, w: 4, h: 4 },
      corner: cornerSVG,
      edgeHorizontal: edgeHorizontalSVG,
      edgeVertical: edgeVerticalSVG,
      mediaSize: 1,
      borderThickness: 8,
      borderSize: 95,
      isHovered: false,
    },
    {
      id: 6,
      video: "https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=1000&auto=format&fit=crop",
      defaultPos: { x: 8, y: 4, w: 4, h: 4 },
      corner: cornerSVG,
      edgeHorizontal: edgeHorizontalSVG,
      edgeVertical: edgeVerticalSVG,
      mediaSize: 1,
      borderThickness: 8,
      borderSize: 95,
      isHovered: false,
    },
    {
      id: 7,
      video: "https://images.unsplash.com/photo-1604356209793-fca674dca977?q=80&w=1000&auto=format&fit=crop",
      defaultPos: { x: 0, y: 8, w: 4, h: 4 },
      corner: cornerSVG,
      edgeHorizontal: edgeHorizontalSVG,
      edgeVertical: edgeVerticalSVG,
      mediaSize: 1,
      borderThickness: 8,
      borderSize: 95,
      isHovered: false,
    },
    {
      id: 8,
      video: "https://images.unsplash.com/photo-1633356122544-f134324ef6db?q=80&w=1000&auto=format&fit=crop",
      defaultPos: { x: 4, y: 8, w: 4, h: 4 },
      corner: cornerSVG,
      edgeHorizontal: edgeHorizontalSVG,
      edgeVertical: edgeVerticalSVG,
      mediaSize: 1,
      borderThickness: 8,
      borderSize: 95,
      isHovered: false,
    },
  ];

  return (
    <Layout>
      {/* Hero Section - Minimalist Typography Focus */}
      <div className="relative py-32 border-b border-cyan-500/[0.1]">
        <div className="absolute inset-0 bg-[#0A0E27]" />
        
        <div className="container px-4 md:px-6 relative z-10">
          <ScrollReveal variant="fadeUp" className="max-w-3xl">
            <h1 className="font-serif text-7xl md:text-8xl font-bold mb-6 text-white leading-tight">
              Our Work
              <span className="text-cyan-400"> Speaks</span>
            </h1>
            <p className="text-xl text-gray-400 leading-relaxed max-w-2xl">
              A curated collection of digital experiences we've crafted for forward-thinking brands and ambitious teams.
            </p>
          </ScrollReveal>
        </div>
      </div>

      {/* Portfolio Grid - Minimalist Masonry */}
      <div className="relative py-32 px-4 md:px-6">
        <div className="absolute inset-0 bg-[#0A0E27]" />
        
        <div className="container relative z-10">
          <ScrollReveal variant="fadeUp">
            <div className="w-full" style={{ minHeight: "800px" }}>
              <DynamicFrameLayout 
                frames={portfolioFrames}
                className="w-full h-full"
                showFrames={false}
                hoverSize={8}
                gapSize={12}
              />
            </div>
          </ScrollReveal>
        </div>

        {/* Subtle accent line */}
        <div className="absolute bottom-0 left-4 md:left-6 w-16 h-1 bg-gradient-to-r from-cyan-500 to-purple-500" />
      </div>

      {/* CTA Section - Teal to Purple Gradient */}
      <section className="relative py-24 border-t border-cyan-500/[0.1] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/[0.05] via-[#0A0E27] to-purple-500/[0.05]" />
        
        <div className="container px-4 md:px-6 relative z-10">
          <ScrollReveal variant="scale" className="text-center max-w-3xl mx-auto">
            <h2 className="font-serif text-5xl md:text-6xl font-bold mb-6 text-white leading-tight">
              Ready to transform your vision?
            </h2>
            <p className="text-lg text-gray-400 mb-10">
              Let's collaborate on something extraordinary.
            </p>
            <button 
              data-testid="button-contact-cta"
              className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 hover:scale-105"
            >
              Start a Conversation
            </button>
          </ScrollReveal>
        </div>
      </section>
    </Layout>
  );
}
