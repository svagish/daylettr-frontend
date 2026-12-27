import { useEffect, useState } from "react"
import { NoteCard } from "../components/NoteCard"
import { ContentSwap, SkeletonBlock } from "../components/ContentSwap"
import { getCollection, removeFromCollection } from "../api/collectionService"

export const CollectionNotes = ({ onBack }) => {
    const [notes, setNotes] = useState([])
    const [total, setTotal] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const fetchCollection = async () => {
            try {
                const data = await getCollection()
                setNotes(data.notes)
                setTotal(data.totalCollected)
            } catch (err) {
                console.error(err)
                setError("Failed to load your collection.")
            } finally {
                setLoading(false)
            }
        }

        fetchCollection()
    }, [])

    async function handleRemove(messageId) {
        // optimistic removal
        setNotes((prev) => prev.filter((n) => n.messageId !== messageId))
        setTotal((prev) => Math.max(0, prev - 1))
        try {
            await removeFromCollection(messageId)
        } catch (err) {
            console.error(err)
            // rollback: refetch to reconcile server state
            try {
                const data = await getCollection()
                setNotes(data.notes)
                setTotal(data.totalCollected)
            } catch (e) {
                console.error(e)
            }
        }
    }

    return (
        <main className="px-8 py-4 max-w-6xl mx-auto">
            {/* TOP ROW */}
            <div className="flex justify-between items-center mb-8">
                <button
                    onClick={onBack}
                    className="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition"
                >
                    ← Back to today
                </button>
                <h2 className="text-2xl font-serif italic text-gray-900 dark:text-white">
                    Your Collection
                </h2>
            </div>

            <ContentSwap
                loading={loading}
                skeleton={
                    <div className="columns-1 md:columns-2 lg:columns-3 gap-4">
                        <SkeletonBlock className="h-24 w-full break-inside-avoid mb-4" />
                        <SkeletonBlock className="h-40 w-full break-inside-avoid mb-4" />
                        <SkeletonBlock className="h-24 w-full break-inside-avoid mb-4" />
                        <SkeletonBlock className="h-32 w-full break-inside-avoid mb-4" />
                    </div>
                }
            >
                {error ? (
                    <p className="text-center text-gray-400 text-sm mt-16">
                        {error}
                    </p>
                ) : notes.length > 0 ? (
                    <>
                        <p className="text-xs text-gray-400 mb-4">
                            {total} note{total === 1 ? "" : "s"} in your collection
                        </p>
                        <div className="columns-1 md:columns-2 lg:columns-3 gap-4">
                            {notes.map((note, index) => (
                                <NoteCard
                                    key={note.messageId}
                                    note={note}
                                    index={index}
                                    onDelete={() =>
                                        handleRemove(note.messageId)
                                    }
                                />
                            ))}
                        </div>
                    </>
                ) : (
                    <p className="text-center text-gray-400 text-sm mt-16">
                        No notes in your collection yet.
                    </p>
                )}
            </ContentSwap>
        </main>
    )
}
