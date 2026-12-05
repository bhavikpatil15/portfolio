import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

/** Minimal boot screen: the monogram and a hairline that draws across, then lifts away. */
export default function Loader() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => setShow(false), 1300);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="loader"
          aria-hidden
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-void"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }}
        >
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="font-display text-5xl tracking-wide text-bone"
          >
            BP<span className="text-ember">.</span>
          </motion.p>
          <div className="mt-8 h-px w-40 overflow-hidden bg-bone/10">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1, ease: [0.65, 0, 0.35, 1] }}
              className="h-px w-full origin-left bg-ember"
            />
          </div>
          <p className="mt-4 font-mono text-[9px] uppercase tracking-tech text-bone/35">Loading</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
