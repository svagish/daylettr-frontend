import { motion, AnimatePresence } from "framer-motion"
import { durations, eases, variants } from "../utils/motion"

const MotionDiv = motion.div

// A pulsing placeholder block. Every skeleton in the app is built from this so
// loading states look identical and reserve the same space (no layout shift).
export const SkeletonBlock = ({ className = "" }) => (
    <div
        className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded ${className}`}
    />
)

// The ONE async loading -> value swap primitive in the app. While `loading`
// shows the skeleton; otherwise shows `children`. A single AnimatePresence at
// the swap boundary fades between the two. `initial={false}` means a warm
// (already-ready) first render paints instantly with no flash.
export const ContentSwap = ({ loading, skeleton, children }) => (
    <AnimatePresence mode="wait" initial={false}>
        {loading ? (
            <MotionDiv
                key="skeleton"
                variants={variants.fade}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: durations.normal, ease: eases.out }}
            >
                {skeleton}
            </MotionDiv>
        ) : (
            <MotionDiv
                key="content"
                variants={variants.fade}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: durations.normal, ease: eases.out }}
            >
                {children}
            </MotionDiv>
        )}
    </AnimatePresence>
)
