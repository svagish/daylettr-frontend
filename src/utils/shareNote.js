import { domToBlob } from "modern-screenshot"
import { CARD_W, CARD_H, SCALE, themeBg } from "./shareCardConfig"

const FILE_NAME = "daylettr-note.png"
const SITE = "daylettr-frontend.vercel.app"
const SHARE_TEXT = "Someone left a little note for you <3 Reveal one, write one — " + SITE

/**
 * Snapshot the off-screen ShareCard into a PNG blob.
 * `theme` must match the card's own theme so the capture's background
 * matches the card's background (avoids a transparent/white halo).
 */
export const captureShareBlob = (node, theme = "light") =>
    domToBlob(node, {
        width: CARD_W,
        height: CARD_H,
        scale: SCALE,
        type: "image/png",
        backgroundColor: themeBg(theme),
    })

/**
 * True when navigator.share exists AND can carry files (the share sheet on
 * Android Chrome / iOS Safari). navigator.canShare needs a real File[] to
 * probe, so we build a tiny throwaway one.
 */
export const isNativeShareAvailable = () => {
    try {
        if (typeof navigator === "undefined" || !navigator.share) return false
        if (typeof navigator.canShare === "function") {
            return navigator.canShare({
                files: [new File([""], FILE_NAME, { type: "image/png" })],
            })
        }
        // Older Safari: no canShare, but navigator.share supports files.
        return !!navigator.canShare || true
    } catch {
        return false
    }
}

/**
 * Open the native share sheet with the note image. AbortError (user
 * dismissed the sheet) is propagated so the caller can treat it as a
 * no-op; everything else throws so the caller can fall back to the
 * Download/Copy menu.
 */
export async function shareNoteBlob(blob) {
    const file = new File([blob], FILE_NAME, { type: "image/png" })
    if (typeof navigator.canShare === "function") {
        if (!navigator.canShare({ files: [file] })) {
            throw new Error("Files not shareable in this browser")
        }
    }
    await navigator.share({ files: [file], title: "Daylettr", text: SHARE_TEXT })
}

/**
 * Copy the note image to the clipboard. Throws when ClipboardItem or
 * clipboard.write is unavailable (or the permission is denied).
 */
export async function copyNoteBlob(blob) {
    if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) {
        throw new Error("Clipboard image writing is not supported")
    }
    await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
    ])
}

/** Trigger a browser download of the note image. */
export function downloadNoteBlob(blob) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = FILE_NAME
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}
