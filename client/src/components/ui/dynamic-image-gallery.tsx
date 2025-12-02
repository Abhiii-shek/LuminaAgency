import { useState, useRef, useEffect } from "react"
import { motion } from "framer-motion"

interface GalleryItem {
  id: string | number
  title: string
  image: string
}

interface DynamicImageGalleryProps {
  items: GalleryItem[]
  className?: string
  gap?: number
}

export function DynamicImageGallery({ 
  items,
  className = "",
  gap = 16
}: DynamicImageGalleryProps) {
  const [hovered, setHovered] = useState<string | number | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  return (
    <div
      ref={containerRef}
      className={`w-full ${className}`}
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        gap: `${gap}px`,
        padding: "20px 0"
      }}
    >
      {items.map((item) => (
        <motion.div
          key={item.id}
          onMouseEnter={() => setHovered(item.id)}
          onMouseLeave={() => setHovered(null)}
          whileHover={{ y: -8 }}
          transition={{ duration: 0.3 }}
          className="group relative overflow-hidden rounded-2xl h-72 bg-white/[0.03] border border-white/[0.08] cursor-pointer"
        >
          {/* Image */}
          <img
            src={item.image}
            alt={item.title}
            className="w-full h-full object-cover transition-all duration-500"
            style={{
              transform: hovered === item.id ? "scale(1.1)" : "scale(1)",
              opacity: 0.9
            }}
          />

          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: hovered === item.id ? 1 : 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col justify-end p-6"
          >
            <h3 className="text-white font-serif text-lg font-medium line-clamp-2">
              {item.title}
            </h3>
            <p className="text-rose-300 text-sm mt-2">Click to view</p>
          </motion.div>

          {/* Shine effect */}
          <motion.div
            initial={{ opacity: 0, x: "-100%" }}
            animate={{
              opacity: hovered === item.id ? 1 : 0,
              x: hovered === item.id ? "100%" : "-100%"
            }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
          />
        </motion.div>
      ))}
    </div>
  )
}
