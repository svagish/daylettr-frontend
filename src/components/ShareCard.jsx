import { forwardRef } from "react"
import { SHARE_WIDTH } from "../utils/shareNote"
import dayLettrLogo from "../assets/daylettr-logo.png"

/**
 * Deterministic, fixed-size quote card captured for sharing.
 * Rendered off-screen (see RevealNote) — never `display: none`, because
 * hidden nodes have no layout and computed-style capture breaks.
 * No responsive classes, no motion: the snapshot must be identical
 * on every capture.
 */
export const ShareCard = forwardRef(({ note }, ref) => {
    return (
        <div
            ref={ref}
            aria-hidden="true"
            style={{ width: SHARE_WIDTH }}
            className="bg-zinc-50 dark:bg-zinc-900 px-12 py-12 text-center"
        >
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-8">
                A note from the person before you...
            </p>

            <h2 className="font-serif text-3xl leading-tight text-zinc-800 dark:text-zinc-100">
                {note.content}
            </h2>

            <div className="mt-12 flex justify-center">
                <img
                    src={dayLettrLogo}
                    alt=""
                    className="h-10 dark:invert"
                />
            </div>
        </div>
    )
})

ShareCard.displayName = "ShareCard"
