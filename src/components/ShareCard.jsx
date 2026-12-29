import { forwardRef } from "react"
import dayLettrLogo from "../assets/daylettr-logo.png"

export const CARD_W = 1280
export const CARD_H = 720

// Tier sizes are capped so the quote card (with its py-14 padding) plus the
// fixed chrome (header, caption, footer, root py-12) always fits 720px:
// the quote may use ~335px max. A 300-char note lands on text-3xl.
const quoteSize = (t) =>
    t.length <= 40 ? "text-7xl" : t.length <= 80 ? "text-6xl" : t.length <= 130 ? "text-5xl" : t.length <= 220 ? "text-4xl" : "text-3xl"

const dots = {
    backgroundImage: "radial-gradient(#d8d0c2 2px, transparent 2px)",
    backgroundSize: "22px 22px",
}

/**
 * Fixed 1280x720 (16:9) share card matching the brand mockup.
 * Rendered off-screen by RevealNote and captured by modern-screenshot.
 *
 * Deliberately light-theme only (no `dark:` variants) so the shared image
 * looks identical regardless of the app theme. No motion, no responsive
 * classes: the snapshot must be identical on every capture.
 */
export const ShareCard = forwardRef(({ content }, ref) => (
    <div
        ref={ref}
        style={{ width: CARD_W, height: CARD_H, backgroundColor: "#faf8f4" }}
        className="relative flex flex-col items-center justify-between overflow-hidden py-12 text-zinc-900"
    >
        {/* dot patches */}
        <div className="absolute right-0 top-0 h-64 w-64 opacity-60" style={dots} />
        <div className="absolute bottom-0 left-0 h-64 w-64 opacity-60" style={dots} />

        {/* header */}
        <div className="relative flex items-center gap-5">
            <div className="flex h-20 w-32 items-center justify-center rounded-2xl bg-white shadow-md">
                <img src={dayLettrLogo} alt="" className="h-14 w-full object-contain" />
            </div>
            <span className="text-6xl font-bold" style={{ fontFamily: "Lora, serif" }}>
                Daylettr
            </span>
        </div>

        {/* caption */}
        <div className="relative text-center">
            <span className="text-5xl" style={{ fontFamily: "Caveat, cursive" }}>
                A note from the person before you...
            </span>
            <div className="mx-auto mt-1 h-0.5 w-full rounded-full bg-[#dcc9b0]" />
        </div>

        {/* quote card */}
        <div
            className="relative flex w-[960px] items-center justify-center rounded-3xl px-16 py-14 text-center"
            style={{ backgroundColor: "#fdfcf9", boxShadow: "0 12px 40px rgba(60,50,30,0.12)" }}
        >
            <p
                className={`${quoteSize(content)} font-bold leading-tight`}
                style={{ fontFamily: "Lora, serif" }}
            >
                “{content}”
            </p>
        </div>

        {/* envelope + footer */}
        <div className="relative flex flex-col items-center gap-3">
            <img src={dayLettrLogo} alt="" className="h-24 object-contain" />
            <span className="text-3xl text-zinc-700">
                Passed forward on Daylettr · daylettr.com
            </span>
        </div>
    </div>
))

ShareCard.displayName = "ShareCard"
