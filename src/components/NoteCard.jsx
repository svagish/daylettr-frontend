import { motion } from "framer-motion"
import { Trash2 } from "lucide-react"
import { durations, eases, variants } from "../utils/motion"

const MotionDiv = motion.div

// badge can be "most_inspiring", "highly_rated", or null
// index: position in the list, used for a small staggered cascade-in.
export const NoteCard = ({ note, onDelete, index = 0 }) => {
    return (
        <MotionDiv
            variants={variants.rise}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{
                duration: durations.normal,
                ease: eases.out,
                delay: Math.min(index * 0.05, 0.3),
            }}
            className="border border-gray-200 dark:border-gray-700 rounded-2xl p-4 sm:p-5 break-inside-avoid mb-4 relative"
        >
            {onDelete && (
                <button
                    className="absolute top-3 right-3 p-1 rounded-full text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                    aria-label="Remove from collection"
                    title="Remove from collection"
                    onClick={onDelete}
                >
                    <Trash2 size={16} />
                </button>
            )}
            <p className="text-sm leading-relaxed text-gray-800 dark:text-gray-200 pr-7">
                {note.content}
            </p>
        </MotionDiv>
    )
}
