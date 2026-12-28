import { domToBlob } from "modern-screenshot"
import { CARD_W, CARD_H } from "../components/ShareCard"

const FILE_NAME = "daylettr-note.png"

/**
 * Snapshot the (off-screen) share card into a high-res PNG blob.
 * The card is 1280x720 CSS px; scale: 2 renders at 2560x1440 so it
 * stays crisp in chat apps and on Retina displays.
 *
 * No `workerUrl`: Vite's default assetsInlineLimit inlines the worker
 * script as a data: URL, which browsers reject for `new Worker`, so the
 * library would just warn and fall back to the main thread anyway.
 * The card's only asset is a same-origin image, so main-thread
 * embedding is fine (and the blob is pre-generated, off the click path).
 */
export const captureShareBlob = (node) =>
    domToBlob(node, {
        width: CARD_W,
        height: CARD_H,
        scale: 2,
        type: "image/png",
        backgroundColor: "#faf8f4",
    })

/**
 * True when `navigator.share({ files })` can open the native share sheet
 * with an image — Android/iOS mobile browsers on a secure context.
 *
 * NOTE: `files` in the probe must be a `File[]`, not `true` (spec), so
 * an empty probe File is passed.
 */
export const isNativeShareAvailable = () => {
    if (typeof navigator.canShare !== "function") return false
    try {
        return navigator.canShare({ files: [new File([""], FILE_NAME, { type: "image/png" })] })
    } catch {
        return false
    }
}

/**
 * Native share sheet on supporting (mobile) browsers.
 * Must be called from a user gesture — keep the click handler free of
 * async capture work (see RevealNote's pre-generated blob).
 */
export const shareNoteBlob = async (blob) => {
    const file = new File([blob], FILE_NAME, { type: "image/png" })
    await navigator.share({ files: [file], title: "Daylettr" })
}

/**
 * Copy the PNG to the clipboard (Chrome, Safari).
 * Firefox desktop doesn't support clipboard images, hence download
 * stays the universal fallback.
 */
export const copyNoteBlob = async (blob) => {
    await navigator.clipboard.write([
        new ClipboardItem({ "image/png": new File([blob], FILE_NAME, { type: "image/png" }) }),
    ])
}

/**
 * Desktop / no-Web-Share fallback: download the PNG.
 */
export const downloadNoteBlob = (blob) => {
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = FILE_NAME
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
}
