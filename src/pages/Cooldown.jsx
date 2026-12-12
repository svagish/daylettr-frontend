
import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { FeaturedNote } from "../components/FeaturedNote"
import { usePositiveVibes } from "../hooks/usePositiveVibes"
import { useFeelingsToday } from "../hooks/useFeelingsToday"
import { useMostInspiring } from "../hooks/useMostInspiring"

// derives "HH:MM:SS" for lastPostedAt + 6 hours; "" if no timestamp
function computeTimeLeft(lastPostedAt) {
    if (!lastPostedAt) return ""

    const reset = new Date(lastPostedAt)
    reset.setHours(reset.getHours() + 6)

    const diff = reset - new Date()
    if (diff <= 0) return "00:00:00"

    const h = String(Math.floor(diff / 3600000)).padStart(2, "0")
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0")
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0")
    return `${h}:${m}:${s}`
}

function useCountdown(lastPostedAt) {
    // initial value derived at mount 
    const [timeLeft, setTimeLeft] = useState(() =>
        computeTimeLeft(lastPostedAt)
    )

    useEffect(() => {
        if (!lastPostedAt) return
        const interval = setInterval(
            () => setTimeLeft(computeTimeLeft(lastPostedAt)),
            1000
        )
        return () => clearInterval(interval)
    }, [lastPostedAt])

    return timeLeft
}

// Crossfade/slide for a stat value: the placeholder ("–", "…") and the real
// value share one box, so the card never shifts while the number settles in.
// Snappier than PageTransition's 0.4s because these are inline numbers.
function AnimatedValue({ value, placeholder = "–", widthClass = "" }) {
    return (
        <p className={`text-xl font-bold text-gray-900 dark:text-white ${widthClass}`}>
            <AnimatePresence mode="wait">
                <motion.span
                    key={value}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="inline-block"
                >
                    {value}
                </motion.span>
            </AnimatePresence>
        </p>
    )
}

export const Cooldown = ({ streak = 0, wordsShared, onYesterday, lastPostedAt, reason = "existing" }) => {
    const timeLeft = useCountdown(lastPostedAt)
    // Cooldown-page metrics: fetched here (not the parent) so the page shows
    // community stats. Each hook serves the visitor's cached value for today
    // first — a reload makes no API call and shows the identical number.
    const { vibes } = usePositiveVibes()
    const { feelings } = useFeelingsToday()
    const { inspiring, loading: inspiringLoading, notFound: inspiringNotFound } = useMostInspiring()

    const heading =
        reason === "posted"
            ? "Your note is now waiting."
            : "You've already shared today."
    const subtext =
        reason === "posted"
            ? "Thank you for sharing a piece of your day."
            : "Come back to share another note."

    return (
        <div className="mt-6 pb-8 flex flex-col items-center gap-6 w-full max-w-xl">
            <div className="text-center">
                <h2 className="text-3xl font-serif text-gray-900 dark:text-white mb-3">
                    {heading}
                </h2>
                <p className="text-sm text-gray-400 max-w-sm mx-auto">
                    {subtext}
                </p>
            </div>

            <div className="grid grid-cols-2 gap-8 text-center">
                <div>
                    <p className="text-xs text-gray-400 tracking-widest mb-1">
                        Message Streak
                    </p>
                    <p className="text-3xl font-mono font-light text-gray-900 dark:text-white">
                        {streak}
                    </p>
                </div>
                <div>
                    <p className="text-xs text-gray-400 tracking-widest mb-1">
                        Next note in:
                    </p>
                    <p className="text-3xl font-mono font-light text-gray-900 dark:text-white">
                        <span className="inline-block w-[8ch]">
                            {timeLeft || "..."}
                        </span>
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 w-full">
                <div
                    className="border border-gray-200 dark:border-gray-700 rounded-xl p-3 text-center"
                    title={vibes?.message || undefined}
                >
                    <AnimatedValue value={vibes ? `${vibes.vibeLevel * 20}%` : "–"} />
                    <p className="text-xs text-gray-400 tracking-widest uppercase mt-1">
                        Positive Vibes Today
                    </p>
                </div>

                <div
                    className="border border-gray-200 dark:border-gray-700 rounded-xl p-3 text-center"
                    title={
                        feelings && feelings.feelings.length
                            ? feelings.feelings.join(", ")
                            : undefined
                    }
                >
                    <AnimatedValue value={feelings?.count ?? "–"} />
                    <p className="text-xs text-gray-400 tracking-widest uppercase mt-1">
                        Different Feelings Today
                    </p>
                </div>

                <div className="col-span-2 border border-gray-200 dark:border-gray-700 rounded-xl p-3 text-center">
                    <AnimatedValue value={wordsShared ?? "…"} />
                    <p className="text-xs text-gray-400 tracking-widest uppercase mt-1">
                        Words Shared by the Community Today
                    </p>
                </div>
            </div>

            <FeaturedNote
                note={inspiring}
                loading={inspiringLoading}
                notFound={inspiringNotFound}
            />

            <button
                onClick={onYesterday}
                className="border border-gray-300 dark:border-gray-600 text-black dark:text-zinc-100 px-6 py-3 rounded-full font-semibold text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition"
            >
                See yesterday's notes
            </button>
        </div>
    )
}
