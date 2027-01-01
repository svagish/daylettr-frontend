import { useEffect, useState } from "react"
import { FeaturedNote } from "../components/FeaturedNote"
import { usePositiveVibes } from "../hooks/usePositiveVibes"
import { useFeelingsToday } from "../hooks/useFeelingsToday"
import { useMostInspiring } from "../hooks/useMostInspiring"
import { ContentSwap, SkeletonBlock } from "../components/ContentSwap"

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

export const Cooldown = ({ streak = 0, wordsShared, onYesterday, lastPostedAt, reason = "existing", darkMode = false }) => {
    const timeLeft = useCountdown(lastPostedAt)
    // Cooldown-page metrics: fetched here (not the parent) so the page shows
    // community stats. Each hook serves the visitor's cached value for today
    // first — a reload makes no API call and shows the identical number.
    const { vibes, loading: vibesLoading } = usePositiveVibes()
    const { feelings, loading: feelingsLoading } = useFeelingsToday()
    const { inspiring, loading: inspiringLoading, notFound: inspiringNotFound } = useMostInspiring()

    const heading =
        reason === "posted"
            ? "Your note is now waiting."
            : "You've already shared today."
    const subtext =
        reason === "posted"
            ? "Thank you for sharing a piece of your day."
            : "Come back to share another note."

    // The page renders only once every stat has settled: on a warm visit the
    // hooks lazy-init from the per-day cache so this is ready on the first
    // render and the page paints instantly; on a cold visit the same-sized
    // skeleton holds the layout and fades in once. No dash/ellipsis is ever
    // painted.
    const statsReady =
        !vibesLoading &&
        !feelingsLoading &&
        !inspiringLoading &&
        wordsShared != null

    const card =
        "border border-gray-200 dark:border-gray-700 rounded-xl p-3 text-center"

    const skeleton = (
        <div className="mt-6 pb-8 flex flex-col items-center gap-6 w-full max-w-xl">
            <SkeletonBlock className="w-64 h-9" />
            <SkeletonBlock className="w-44 h-3" />
            <div className="grid grid-cols-2 gap-8 w-full">
                {[0, 1].map((i) => (
                    <div key={i} className="flex flex-col items-center gap-2">
                        <SkeletonBlock className="w-24 h-3" />
                        <SkeletonBlock className="w-28 h-9" />
                    </div>
                ))}
            </div>
            <div className="grid grid-cols-2 gap-3 w-full">
                <SkeletonBlock className="h-[72px]" />
                <SkeletonBlock className="h-[72px]" />
                <SkeletonBlock className="col-span-2 h-[72px]" />
            </div>
            <SkeletonBlock className="w-full max-w-md h-24 rounded-2xl" />
        </div>
    )

    return (
        <ContentSwap loading={!statsReady} skeleton={skeleton}>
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
                    <div className={card} title={vibes?.message || undefined}>
                        <p className="text-xl font-bold text-gray-900 dark:text-white">
                            {vibes ? `${vibes.vibeLevel * 20}%` : "–"}
                        </p>
                        <p className="text-xs text-gray-400 tracking-widest uppercase mt-1">
                            Positive Vibes Today
                        </p>
                    </div>

                    <div
                        className={card}
                        title={
                            feelings
                                ? feelings.gist ||
                                  (feelings.feelings.length
                                      ? `Feelings today: ${feelings.feelings.join(", ")}`
                                      : undefined)
                                : undefined
                        }
                    >
                        <p className="text-xl font-bold text-gray-900 dark:text-white">
                            {feelings?.count ?? "–"}
                        </p>
                        <p className="text-xs text-gray-400 tracking-widest uppercase mt-1">
                            Different Feelings Today
                        </p>
                    </div>

                    <div className={`${card} col-span-2`}>
                        <p className="text-xl font-bold text-gray-900 dark:text-white">
                            {wordsShared ?? "…"}
                        </p>
                        <p className="text-xs text-gray-400 tracking-widest uppercase mt-1">
                            Words Shared by the Community Today
                        </p>
                    </div>
                </div>

                <FeaturedNote
                    note={inspiring}
                    loading={inspiringLoading}
                    notFound={inspiringNotFound}
                    darkMode={darkMode}
                />

                <button
                    onClick={onYesterday}
                    className="border border-gray-300 dark:border-gray-600 text-black dark:text-zinc-100 px-6 py-3 rounded-full font-semibold text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                    See yesterday's notes
                </button>
            </div>
        </ContentSwap>
    )
}
