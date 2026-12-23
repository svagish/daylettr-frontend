import { useEffect, useRef, useState } from "react"
import { RevealedNote } from "../components/RevealedNote"
import { NoteActions } from "../components/NoteActions"
import { MotivationSlider } from "../components/MotivationSlider"
import { WriteNoteFooter } from "../components/WriteNoteFooter"
import { ShareCard } from "../components/ShareCard"
import {
    captureShareBlob,
    downloadNoteBlob,
    isShareFilesSupported,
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
    const blobRef = useRef(null)
    const [sharing, setSharing] = useState(false)

    // Pre-generate the snapshot so the share click is a pure user gesture
    // (Safari rejects navigator.share if the handler does async work first).
    // First pass is slow (font/image embedding) and warms the browser font
    // cache; the second pass after document.fonts.ready is authoritative.
    useEffect(() => {
        blobRef.current = null
        let cancelled = false

        const firstPass = captureShareBlob(cardRef.current, darkMode).catch(
            () => null
        )
        firstPass
            .then(() => document.fonts?.ready)
            .then(() => captureShareBlob(cardRef.current, darkMode))
            .then((blob) => {
                if (!cancelled && blob) blobRef.current = blob
            })

        return () => {
            cancelled = true
        }
    }, [note, darkMode])

    const handleShare = async () => {
        if (sharing || !cardRef.current) return
        setSharing(true)
        try {
            // Degraded path: pre-capture not finished yet (rare) — capture
            // here. May lose Safari's gesture requirement; acceptable.
            const blob =
                blobRef.current ??
                (await captureShareBlob(cardRef.current, darkMode))
            if (isShareFilesSupported()) {
                await shareNoteBlob(blob)
            } else {
                downloadNoteBlob(blob)
            }
        } catch (err) {
            // AbortError = user dismissed the share sheet — not an error.
            if (err?.name !== "AbortError")
                console.error("Sharing note failed:", err)
        } finally {
            setSharing(false)
        }
    }

    return (
        <div className="flex flex-col items-center w-full px-4 mx-auto">
            <RevealedNote note={note} />
            <NoteActions
                onShare={handleShare}
                sharing={sharing}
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
                <ShareCard ref={cardRef} note={note} />
            </div>
        </div>
    )
}
