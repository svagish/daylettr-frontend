import { useEffect, useRef, useState } from "react"
import { Bookmark, Download, Copy, Loader2 } from "lucide-react"

export const NoteActions = ({
    onShare,
    onDownload,
    onCopy,
    sharing = false,
    canNativeShare = false,
    collected = false,
    onToggleCollection,
}) => {
    const [menuOpen, setMenuOpen] = useState(false)
    const [copied, setCopied] = useState(false)
    const menuRef = useRef(null)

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

    const handleShareClick = async () => {
        if (sharing) return
        // Native share sheet on mobile (Android/iOS) — the industry standard.
        if (canNativeShare) {
            try {
                await onShare()
            } catch (err) {
                // AbortError = user dismissed the share sheet — not an error.
                // Anything else (e.g. browser refused navigator.share after
                // the async capture) → fall back to the explicit menu.
                if (err?.name !== "AbortError") setMenuOpen(true)
            }
            return
        }
        // Desktop / no Web Share API: small popover with explicit actions.
        setMenuOpen((o) => !o)
    }

    return (
        <div className="flex items-center gap-2 mt-4">
            <button
                className="group relative p-2 rounded-full transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 bg-zinc-100 dark:bg-zinc-800"
                aria-label={collected ? "Remove from collection" : "Add to collection"}
                aria-pressed={collected}
                title={collected ? "Remove from collection" : "Add to collection"}
                onClick={onToggleCollection}
            >
                <div style={{ transform: "none" }}>
                    <Bookmark
                        size={20}
                        fill={collected ? "currentColor" : "none"}
                        className="transition-colors duration-300 text-zinc-400 group-hover:text-zinc-600 dark:text-zinc-500 dark:group-hover:text-zinc-300"
                    />
                </div>
            </button>
            <div className="relative" ref={menuRef}>
                <button
                    className="px-4 py-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all rounded-full text-xs font-bold flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                    title={sharing ? "Preparing image…" : "Share as image"}
                    aria-busy={sharing}
                    aria-haspopup="menu"
                    aria-expanded={!canNativeShare && menuOpen}
                    disabled={sharing}
                    onClick={handleShareClick}
                >
                    {sharing ? (
                        <Loader2 size={14} className="animate-spin" />
                    ) : (
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                            <polyline points="16 6 12 2 8 6" />
                            <line x1="12" y1="2" x2="12" y2="15" />
                        </svg>
                    )}
                    {sharing ? "Preparing…" : "Share this note"}
                </button>

                {menuOpen && (
                    <div
                        role="menu"
                        className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 flex flex-col gap-1 rounded-xl bg-white dark:bg-zinc-800 shadow-lg border border-zinc-200 dark:border-zinc-700 p-1 min-w-44 z-10"
                    >
                        <button
                            role="menuitem"
                            className="px-3 py-2 rounded-lg text-left text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 flex items-center gap-2"
                            onClick={() => {
                                setMenuOpen(false)
                                onDownload()
                            }}
                        >
                            <Download size={14} />
                            Download image
                        </button>
                        <button
                            role="menuitem"
                            className="px-3 py-2 rounded-lg text-left text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 flex items-center gap-2"
                            onClick={async () => {
                                setMenuOpen(false)
                                try {
                                    await onCopy()
                                    setCopied(true)
                                } catch {
                                    /* unsupported / rejected — menu just closes */
                                }
                            }}
                        >
                            <Copy size={14} />
                            {copied ? "Copied!" : "Copy image"}
                        </button>
                    </div>
                )}
            </div>
            <button
                className="text-zinc-300 hover:text-red-500 transition-colors flex items-center justify-center h-8"
                title="Report this note"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                    <line x1="4" y1="22" x2="4" y2="15" />
                </svg>
            </button>
        </div>
    )
}
