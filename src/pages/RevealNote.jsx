import { useRef, useState } from "react"
import { RevealedNote } from "../components/RevealedNote"
import { NoteActions } from "../components/NoteActions"
import { MotivationSlider } from "../components/MotivationSlider"
import { WriteNoteFooter } from "../components/WriteNoteFooter"
import { ShareCard } from "../components/ShareCard"
import {
    captureShareBlob,
    copyNoteBlob,
    downloadNoteBlob,
    isNativeShareAvailable,
    shareNoteBlob,
} from "../utils/shareNote"

export const RevealNote = ({
    note,
    onRate,
    onWrite,
    darkMode,
    onToggleTheme,
    collected,
    onToggleCollection,
}) => {
    const cardRef = useRef(null)
    const [sharing, setSharing] = useState(false)
    const theme = darkMode ? "dark" : "light"

    // Capture on demand (no pre-generation): fonts/logo are already cached
    // by the time the user clicks, so a capture here is cheap (~100–300 ms).
    const captureNow = () => captureShareBlob(cardRef.current, theme)

    const handleShare = async () => {
        if (sharing || !cardRef.current) return
        setSharing(true)
        try {
            const blob = await captureNow()
            await shareNoteBlob(blob)
        } catch (err) {
            // AbortError = user dismissed the share sheet — not an error.
            // Anything else (e.g. browser refused navigator.share after the
            // async capture) is rethrown so the caller can fall back to the
            // Download/Copy menu.
            if (err?.name !== "AbortError") throw err
        } finally {
            setSharing(false)
        }
    }

    const handleDownload = async () => {
        if (sharing || !cardRef.current) return
        setSharing(true)
        try {
            downloadNoteBlob(await captureNow())
        } catch (err) {
            console.error("Downloading note image failed:", err)
        } finally {
            setSharing(false)
        }
    }

    const handleCopy = async () => {
        if (sharing || !cardRef.current) return
        setSharing(true)
        try {
            await copyNoteBlob(await captureNow())
        } catch (err) {
            console.error("Copying note image failed:", err)
        } finally {
            setSharing(false)
        }
    }

    return (
        <div className="flex flex-col items-center w-full px-4 mx-auto">
            <RevealedNote note={note} />
            <NoteActions
                onShare={handleShare}
                onDownload={handleDownload}
                onCopy={handleCopy}
                sharing={sharing}
                canNativeShare={isNativeShareAvailable()}
                collected={collected}
                onToggleCollection={onToggleCollection}
            />
            <MotivationSlider onRate={onRate} />
            <WriteNoteFooter
                onWrite={onWrite}
                darkMode={darkMode}
                onToggleTheme={onToggleTheme}
            />

            {/* Off-screen snapshot target. Kept in layout (not display:none)
                so computed styles and layout can be captured. */}
            <div
                aria-hidden="true"
                style={{
                    position: "fixed",
                    left: "-9999px",
                    top: 0,
                    pointerEvents: "none",
                }}
            >
                <ShareCard ref={cardRef} content={note.content} theme={theme} />
            </div>
        </div>
    )
}
