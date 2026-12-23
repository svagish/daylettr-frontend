import { domToBlob } from "modern-screenshot"

export const SHARE_WIDTH = 600
export const SHARE_SCALE = 2

export const isShareFilesSupported = () =>
    typeof navigator.canShare === "function" && navigator.canShare({ files: true })

/**
 * Snapshot the (off-screen) share card into a PNG blob.
 * `domToBlob` reads computed styles and lets the browser render the clone,
 * so Tailwind v4 `oklch()` colors work with no CSS-parsing layer.
 *
 * No `workerUrl`: Vite's default assetsInlineLimit inlines the 1.8KB
 * worker script as a data: URL, which browsers reject for `new Worker`,
 * so the library would just warn and fall back to the main thread anyway.
 * The card's only asset is a small same-origin image, so main-thread
 * embedding is fine (and the blob is pre-generated, off the click path).
 */
export const captureShareBlob = (node, isDark) =>
    domToBlob(node, {
        scale: SHARE_SCALE,
        width: SHARE_WIDTH,
        backgroundColor: isDark ? "#18181b" : "#fafafa",
    })

/**
 * Native share sheet on supporting (mobile) browsers.
 * Must be called from a user gesture — keep the click handler free of
 * async capture work (see RevealNote's pre-generated blob).
 */
export const shareNoteBlob = async (blob) => {
    const file = new File([blob], "daylettr-note.png", { type: blob.type })
    await navigator.share({ files: [file] })
}

/**
 * Desktop / no-Web-Share fallback: download the PNG.
 */
export const downloadNoteBlob = (blob) => {
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = "daylettr-note.png"
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
}
