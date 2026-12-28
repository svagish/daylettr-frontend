import { useEffect, useRef, useState } from "react"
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
    const blobRef = useRef(null)
    const [sharing, setSharing] = useState(false)

    // Pre-generate the snapshot so the share click is a pure user gesture
    // (Safari rejects navigator.share if the handler does async work first).
    // The card is light-theme only (brand mockup), so it no longer depends
    // on darkMode — re-capture only happens when the note changes.
    // First pass is slow (font/image embedding); the second pass after
    // document.fonts.ready is authoritative.
    useEffect(() => {
        blobRef.current = null
        let cancelled = false

        captureShareBlob(cardRef.current)
            .then(() => document.fonts?.ready)
            .then(() => captureShareBlob(cardRef.current))
            .then((blob) => {
                if (!cancelled && blob) blobRef.current = blob
            })
            .catch(() => {})

        return () => {
            cancelled = true
        }
    }, [note])

    const captureNow = async () =>
        blobRef.current ?? (await captureShareBlob(cardRef.current))

    const handleShare = async () => {
        if (sharing || !cardRef.current) return
        setSharing(true)
        try {
            // Degraded path: pre-capture not finished yet (rare) — capture
            // here. May lose Safari's gesture requirement; acceptable.
            const blob = await captureNow()
            await shareNoteBlob(blob)
        } catch (err) {
            // AbortError = user dismissed the share sheet — not an error.
            if (err?.name !== "AbortError")
                console.error("Sharing note failed:", err)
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
                <ShareCard ref={cardRef} content={note.content} />
            </div>
        </div>
    )
}
