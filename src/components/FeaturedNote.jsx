import { useEffect, useRef, useState } from "react"
import { Copy, Download } from "lucide-react"
import { ContentSwap, SkeletonBlock } from "./ContentSwap"
import { ShareCard } from "./ShareCard"
import {
    captureShareBlob,
    copyNoteBlob,
    downloadNoteBlob,
    isNativeShareAvailable,
    shareNoteBlob,
} from "../utils/shareNote"
import {
    collectNote,
    isCollected,
    removeFromCollection,
} from "../api/collectionService"

export const FeaturedNote = ({ note, loading = false, notFound = false }) => {
    const [collected, setCollected] = useState(false)
    const [sharing, setSharing] = useState(false)
    const [menuOpen, setMenuOpen] = useState(false)
    const [copied, setCopied] = useState(false)
    const cardRef = useRef(null)
    const blobRef = useRef(null)
    const menuRef = useRef(null)

    const canNativeShare = isNativeShareAvailable()

    // Server is source of truth: sync bookmark state when the note loads.
    useEffect(() => {
        if (!note?.messageId) return
        isCollected(note.messageId)
            .then(setCollected)
            .catch((err) => console.error(err))
    }, [note])

    // Pre-generate the share snapshot so the share click is a pure user
    // gesture (Safari rejects navigator.share if the handler does async work
    // first). Second pass after document.fonts.ready is authoritative.
    // The card is light-theme only (brand mockup), so no theme re-capture.
    useEffect(() => {
        blobRef.current = null
        if (!cardRef.current) return
        let cancelled = false
        captureShareBlob(cardRef.current)
            .catch(() => null)
            .then(() => document.fonts?.ready)
            .then(() => (cancelled ? null : captureShareBlob(cardRef.current)))
            .then((blob) => {
                if (!cancelled && blob) blobRef.current = blob
            })
        return () => {
            cancelled = true
        }
    }, [note])

    // Close the desktop fallback menu on outside click / Escape.
    useEffect(() => {
        if (!menuOpen) return
        const onPointerDown = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target))
                setMenuOpen(false)
        }
        const onKey = (e) => e.key === "Escape" && setMenuOpen(false)
        document.addEventListener("mousedown", onPointerDown)
        document.addEventListener("keydown", onKey)
        return () => {
            document.removeEventListener("mousedown", onPointerDown)
            document.removeEventListener("keydown", onKey)
        }
    }, [menuOpen])

    useEffect(() => {
        if (!copied) return
        const t = setTimeout(() => setCopied(false), 2000)
        return () => clearTimeout(t)
    }, [copied])

    async function handleToggleCollection() {
        if (!note?.messageId) return
        const wasCollected = collected
        setCollected(!wasCollected)
        try {
            if (wasCollected) {
                await removeFromCollection(note.messageId)
            } else {
                await collectNote(note.messageId)
            }
        } catch (err) {
            console.error(err)
            // restore pre-toggle state on failure
            setCollected(wasCollected)
        }
    }

    const captureNow = async () =>
        blobRef.current ?? (await captureShareBlob(cardRef.current))

    async function handleShare() {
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

    async function handleDownload() {
        if (sharing || !cardRef.current) return
        setMenuOpen(false)
        setSharing(true)
        try {
            downloadNoteBlob(await captureNow())
        } catch (err) {
            console.error("Downloading note image failed:", err)
        } finally {
            setSharing(false)
        }
    }

    async function handleCopy() {
        if (sharing || !cardRef.current) return
        setMenuOpen(false)
        setSharing(true)
        try {
            await copyNoteBlob(await captureNow())
            setCopied(true)
        } catch (err) {
            // Unsupported / rejected — menu just closes.
            console.error("Copying note image failed:", err)
        } finally {
            setSharing(false)
        }
    }

    // Native share sheet on mobile (Android/iOS) — the industry standard.
    // Desktop / no Web Share API: small popover with explicit actions.
    function handleShareButtonClick() {
        if (sharing) return
        if (canNativeShare) {
            handleShare()
            return
        }
        setMenuOpen((o) => !o)
    }

    const card =
        "bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-900/30 rounded-2xl p-4 shadow-sm"

    return (
        <div className="mt-4 w-full max-w-md">
            <ContentSwap
                loading={loading}
                skeleton={
                    <div className={card}>
                        <div className="flex items-center gap-2 mb-4">
                            <span>🏆</span>
                            <span className="text-xs font-semibold tracking-widest text-amber-700 uppercase">
                                Yesterday's Most Inspiring Note
                            </span>
                        </div>
                        <SkeletonBlock className="h-12 w-full" />
                    </div>
                }
            >
                {!note && notFound ? (
                    <div className={card}>
                        <div className="flex items-center gap-2 mb-4">
                            <span>🏆</span>
                            <span className="text-xs font-semibold tracking-widest text-amber-700 uppercase">
                                Yesterday's Most Inspiring Note
                            </span>
                        </div>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">
                            No notes yet yesterday.
                        </p>
                    </div>
                ) : note ? (
                    <>
                        <div className={card}>
                            <div
                                className="flex items-center gap-2 mb-4"
                                title={note.reason}
                            >
                                <span>🏆</span>
                                <span className="text-xs font-semibold tracking-widest text-amber-700 uppercase">
                                    Yesterday's Most Inspiring Note
                                </span>
                            </div>
                            <p className="font-serif text-lg text-zinc-800 dark:text-zinc-200 leading-relaxed italic mb-4">
                                "
                                {note.content}
                                "
                            </p>
                            <div className="flex justify-end gap-1 mt-4">
                                {/*add to collection*/}

                                <button
                                    className="group relative p-2 rounded-full transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:bg-yellow-100 dark:hover:bg-yellow-900/20"
                                    title={
                                        collected
                                            ? "Remove from collection"
                                            : "Add to collection"
                                    }
                                    onClick={handleToggleCollection}
                                >
                                    <div style={{ transform: "none" }}>
                                        {collected ? (
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="20"
                                                height="20"
                                                viewBox="0 0 24 24"
                                                fill="currentColor"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                className="transition-colors duration-300 text-zinc-800 dark:text-zinc-200"
                                            >
                                                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                                            </svg>
                                        ) : (
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="20"
                                                height="20"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                className="transition-colors duration-300 text-zinc-400 group-hover:text-zinc-600 dark:text-zinc-500 dark:group-hover:text-zinc-300"
                                            >
                                                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                                            </svg>
                                        )}
                                    </div>
                                </button>

                                {/*share*/}
                                <div className="relative" ref={menuRef}>
                                    <button
                                        className="p-2 text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors rounded-full hover:bg-yellow-100 dark:hover:bg-yellow-900/20"
                                        title={
                                            sharing
                                                ? "Preparing image…"
                                                : "Share this note"
                                        }
                                        aria-busy={sharing}
                                        aria-haspopup="menu"
                                        aria-expanded={
                                            !canNativeShare && menuOpen
                                        }
                                        disabled={sharing}
                                        onClick={handleShareButtonClick}
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="20"
                                            height="20"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                                            <polyline points="16 6 12 2 8 6"></polyline>
                                            <line x1="12" y1="2" x2="12" y2="15"></line>
                                        </svg>
                                    </button>

                                    {menuOpen && (
                                        <div
                                            role="menu"
                                            className="absolute bottom-full right-0 mb-2 flex flex-col gap-1 rounded-xl bg-white dark:bg-zinc-800 shadow-lg border border-zinc-200 dark:border-zinc-700 p-1 min-w-44 z-10"
                                        >
                                            <button
                                                role="menuitem"
                                                className="px-3 py-2 rounded-lg text-left text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 flex items-center gap-2"
                                                onClick={handleDownload}
                                            >
                                                <Download size={14} />
                                                Download image
                                            </button>
                                            <button
                                                role="menuitem"
                                                className="px-3 py-2 rounded-lg text-left text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 flex items-center gap-2"
                                                onClick={handleCopy}
                                            >
                                                <Copy size={14} />
                                                {copied ? "Copied!" : "Copy image"}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Off-screen snapshot target. Kept in layout (not
                            display:none) so computed styles can be captured. */}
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
                    </>
                ) : null}
            </ContentSwap>
        </div>
    )
}
