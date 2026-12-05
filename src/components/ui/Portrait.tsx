import { motion } from "framer-motion";

/**
 * Portrait sitting directly in the void. No frame, caption, or overlays:
 * the photo's edges dissolve into the black page background.
 */
export default function Portrait({ src }: { src?: string }) {
  // Fade all four edges: a vertical and a horizontal gradient, intersected.
  const vertical = "linear-gradient(to bottom, transparent 0%, #000 22%, #000 78%, transparent 100%)";
  const horizontal = "linear-gradient(to right, transparent 0%, #000 22%, #000 78%, transparent 100%)";
  const fade = `${vertical}, ${horizontal}`;

  return (
    <motion.figure
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-[420px]"
    >
      <div
        className="relative aspect-[3/4] overflow-hidden bg-void"
        style={{
          maskImage: fade,
          maskComposite: "intersect",
          WebkitMaskImage: fade,
          WebkitMaskComposite: "source-in",
        }}
      >
        {src ? (
          <img
            src={src}
            alt="Portrait of Bhavik Patil"
            loading="lazy"
            decoding="async"
            className="portrait-treatment h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full bg-void" />
        )}
      </div>
    </motion.figure>
  );
}
