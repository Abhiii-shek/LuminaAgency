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
      {/* Hero Section */}
      <div className="relative py-24 border-b border-white/[0.08]">
        <div className="absolute inset-0 bg-[#030303]" />
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-rose-500/[0.05] blur-3xl" />
        
        <div className="container px-4 md:px-6 text-center relative z-10">
          <ScrollReveal variant="fadeUp">
            <h1 className="font-serif text-6xl font-medium mb-4 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
              Our Portfolio
            </h1>
            <p className="text-lg text-white/60 max-w-2xl mx-auto">
              Explore our latest graphic design and video editing work. Hover over items to see details.
            </p>
          </ScrollReveal>
        </div>
      </div>

      {/* Dynamic Frame Layout Portfolio */}
      <div className="relative py-24">
        <div className="absolute inset-0 bg-[#030303]" />
        <div className="container px-4 md:px-6 relative z-10">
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
      </div>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-indigo-500/10 via-transparent to-rose-500/10 border-t border-white/[0.08]">
        <div className="container px-4 md:px-6">
          <ScrollReveal variant="scale" className="text-center max-w-2xl mx-auto">
            <h2 className="font-serif text-4xl font-medium mb-4 text-white">Ready to Start Your Project?</h2>
            <p className="text-white/60 mb-8">
              Let's discuss your next big idea and how we can bring it to life.
            </p>
          </ScrollReveal>
        </div>
      </section>
    </Layout>
  );
}
