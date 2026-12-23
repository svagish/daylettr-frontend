import { Bookmark, Loader2 } from "lucide-react"

export const NoteActions = ({ onShare, sharing = false, collected = false, onToggleCollection }) => {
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
            <button
                className="px-4 py-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all rounded-full text-xs font-bold flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                title={sharing ? "Preparing image…" : "Share as image"}
                aria-busy={sharing}
                disabled={sharing}
                onClick={onShare}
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
