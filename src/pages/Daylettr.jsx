import { Header } from "../components/Header"
import { Hero } from "../components/Hero"
import { ActionButtons } from "../components/ActionButtons"
import { ThemeToggle } from "../components/ThemeToggle"
import { FeaturedNote } from "../components/FeaturedNote"
import {
    getTodaysNote,
    postNote,
    cooldownStatus,
} from "../api/messageService"
import {
    collectNote,
    removeFromCollection,
    isCollected,
} from "../api/collectionService"
import { useVisitor } from "../hooks/useVisitor"
import { useTheme } from "../hooks/useTheme"
import { useStreak } from "../hooks/useStreak"
import { useWordsToday } from "../hooks/useWordsToday"
import { useMood } from "../hooks/useMood"
import { usePositiveVibes } from "../hooks/usePositiveVibes"
import { useMostInspiring } from "../hooks/useMostInspiring"
import { useFeelingsToday } from "../hooks/useFeelingsToday"
import { useState, useEffect } from "react"
import { Cooldown } from "./Cooldown"
import { RevealNote } from "./RevealNote"
import { WriteNote } from "./WriteNote"
import { YesterdayNotes } from "./YesterdayNotes"
import { CollectionNotes } from "./CollectionNotes"
import { AnimatePresence } from "framer-motion"
import { PageTransition } from "../components/PageTransition"

export const DaylettrPage = () => {
    const visitorId = useVisitor()
    const { isDark, toggleTheme } = useTheme()
    const { streak, refresh: refreshStreak } = useStreak(visitorId)
    const { wordsToday, refresh: refreshWordsToday } = useWordsToday()
    const { mood } = useMood()
    const { vibes } = usePositiveVibes()
    const { inspiring, loading: inspiringLoading, notFound: inspiringNotFound } = useMostInspiring()
    const { feelings } = useFeelingsToday()
    const [view, setView] = useState("") // "" | "landing" | "reading" | "writing" | "cooldown" | "yesterday" | "collection"
    const [note, setNote] = useState(null)
    const [rating, setRating] = useState(50)
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)
    const [history, setHistory] = useState([]) // view stack for back navigation
    const [collectedIds, setCollectedIds] = useState([])
    const [lastPostedAt, setLastPostedAt] = useState(null)
    const [cooldownReason, setCooldownReason] = useState("posted")

    useEffect(() => {
        async function checkInitialStatus() {
            try {
                const status = await cooldownStatus()
                setLastPostedAt(status.lastPostedAt)
                if (status.onCooldown) {
                    setCooldownReason("existing")
                }
                setView(status.onCooldown ? "cooldown" : "landing")
            } catch {
                setView("landing")
            }
        }
        if (visitorId) checkInitialStatus()
    }, [visitorId])

    useEffect(() => {
        if (view === "reading" && note?.id) {
            // Server is source of truth: sync bookmark state on entering
            // the reading view (also covers back-navigation from the
            // collection page, where removals happen locally there).
            isCollected(note.id)
                .then((collected) => {
                    setCollectedIds((prev) => {
                        const has = prev.includes(note.id)
                        if (collected && !has) return [...prev, note.id]
                        if (!collected && has)
                            return prev.filter((id) => id !== note.id)
                        return prev
                    })
                })
                .catch((err) => console.error(err))
        }
    }, [view, note])

    async function handleReveal() {
        setLoading(true)
        try {
            const data = await getTodaysNote()
            setNote(data)
            setView("reading")
        } catch (err) {
            if (err.response?.status === 400) {
                setCooldownReason("existing")
                setView("cooldown")
            }
        } finally {
            setLoading(false)
        }
    }

    async function handleSubmit(text) {
        try {
            await postNote(text, note.id, rating)
            // note was just posted — anchor the 6h countdown to now
            setLastPostedAt(new Date().toISOString())
            setCooldownReason("posted")
            setView("cooldown")
            // a new note means a new streak day — refresh the badge/chip
            refreshStreak()
            // your words just landed in today's community count
            refreshWordsToday()
        } catch {
            setError("Failed to send your note.")
        }
    }

    async function toggleCollection(messageId) {
        const wasCollected = collectedIds.includes(messageId)
        setCollectedIds(
            wasCollected
                ? collectedIds.filter((id) => id !== messageId)
                : [...collectedIds, messageId]
        )
        try {
            if (wasCollected) {
                await removeFromCollection(messageId)
            } else {
                await collectNote(messageId)
            }
        } catch (err) {
            console.error(err)
            // collectedIds (closure) is the pre-toggle state — restore it
            setCollectedIds(collectedIds)
        }
    }

    // pushView records the current view on the stack before navigating
    // forward, so "Back" works at any depth (yesterday -> collection ->
    // back -> back, etc.). Guards: the header bookmark is visible on
    // every view, including the collection page and the initial loading
    // state — without them, "" or "collection" would land on the stack
    // and Back would navigate to a dead end.
    function pushView(next) {
        if (!view || next === view) return
        setHistory((h) => [...h, view])
        setView(next)
    }

    function goToYesterday() {
        pushView("yesterday")
    }

    function goToCollection() {
        pushView("collection")
    }

    function backToPrevious() {
        const prev = history[history.length - 1]
        if (!prev) return
        setHistory((h) => h.slice(0, -1))
        setView(prev)
    }

    return (
        <div className="min-h-screen bg-white dark:bg-[#121212] text-black dark:text-white transition-colors duration-300">            <Header onOpenCollection={goToCollection} streak={streak} mood={mood} />
            {view === "yesterday" || view === "collection" ? (
                    <AnimatePresence mode="wait">
                        {view === "yesterday" ? (
                            <PageTransition key="yesterday">
                                <YesterdayNotes onBack={backToPrevious} />
                            </PageTransition>
                        ) : (
                            <PageTransition key="collection">
                                <CollectionNotes onBack={backToPrevious} />
                            </PageTransition>
                        )}
                    </AnimatePresence>
                ) : (
                    <>
                        <AnimatePresence mode="wait">
                            <main className="flex flex-col items-center px-4">
                                {view === "" && (
                                    <PageTransition key="loading">
                                        <div className="mt-32 text-gray-400 text-sm animate-pulse">
                                            Loading...
                                        </div>
                                    </PageTransition>
                                )}

                                {view === "landing" && (
                                    <PageTransition key="landing">
                                        <div className="flex flex-col items-center mb-4">
                                            <Hero />
                                            <ActionButtons
                                                onReveal={handleReveal}
                                                onYesterday={goToYesterday}
                                                loading={loading}
                                            />
                                            <ThemeToggle
                                                darkMode={isDark}
                                                onToggle={toggleTheme}
                                            />
                                            <FeaturedNote
                                                note={inspiring}
                                                loading={inspiringLoading}
                                                notFound={inspiringNotFound}
                                                onClickAdd={() => {}}
                                                onClickRemove={() => {}}
                                            />
                                        </div>
                                    </PageTransition>
                                )}

                                {view === "reading" && note && (
                                    <PageTransition key="reading">
                                        <RevealNote
                                            note={note}
                                            darkMode={isDark}
                                            onToggleTheme={toggleTheme}
                                            onWrite={() => setView("writing")}
                                            onRate={setRating}
                                            collected={collectedIds.includes(
                                                note.id
                                            )}
                                            onToggleCollection={() =>
                                                toggleCollection(note.id)
                                            }
                                        />
                                    </PageTransition>
                                )}

                                {view === "writing" && (
                                    <PageTransition key="writing">
                                        <WriteNote
                                            onSubmit={handleSubmit}
                                            error={error}
                                        />
                                    </PageTransition>
                                )}

                                {view === "cooldown" && (
                                    <PageTransition key="cooldown">
                                        <Cooldown
                                            onYesterday={goToYesterday}
                                            lastPostedAt={lastPostedAt}
                                            reason={cooldownReason}
                                            streak={streak?.currentStreak ?? 0}
                                            wordsShared={wordsToday}
                                            stats={{
                                                positiveVibes: vibes ? vibes.vibeLevel * 20 : null,
                                                feelings: feelings?.count ?? null
                                            }}
                                            inspiring={inspiring}
                                            inspiringLoading={inspiringLoading}
                                            inspiringNotFound={inspiringNotFound}
                                        />
                                    </PageTransition>
                                )}
                            </main>
                        </AnimatePresence>
                    </>
                )}
            </div>
    )
}
