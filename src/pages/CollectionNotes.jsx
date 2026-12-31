import { useEffect, useState } from "react"
import { NoteCard } from "../components/NoteCard"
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
        <main className="px-4 sm:px-6 md:px-8 py-4 max-w-6xl mx-auto">
            {/* TOP ROW */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-6 sm:mb-8">
                <button
                    onClick={onBack}
                    className="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition"
                >
                    ← Back to today
                </button>
                <h2 className="text-xl sm:text-2xl font-serif italic text-gray-900 dark:text-white">
                    Your Collection
                </h2>
            </div>

            {/* ERROR STATE */}
            {!loading && error && (
                <p className="text-center text-gray-400 text-sm mt-16">
                    {error}
                </p>
            )}

            {/* NOTES GRID — cards fade in staggered via NoteCard (variants.rise) */}
            {!loading && !error && notes.length > 0 && (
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
            )}

            {/* EMPTY STATE */}
            {!loading && !error && notes.length === 0 && (
                <p className="text-center text-gray-400 text-sm mt-16">
                    No notes in your collection yet.
                </p>
            )}
        </main>
    )
}
