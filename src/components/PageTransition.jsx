import { motion } from "framer-motion";
import { durations, eases, variants } from "../utils/motion";

// The app's whole-page transition. All tokens/variants live in
// src/utils/motion.js so every surface shares one motion system.
export const PageTransition = ({ children })=> {
  return (
    <motion.div
      variants={variants.page}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: durations.slow, ease: eases.inOut }}
    >
      {children}
    </motion.div>
  );
}
