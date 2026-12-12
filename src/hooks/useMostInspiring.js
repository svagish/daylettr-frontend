import { useState, useEffect, useCallback } from "react"
import { getYesterdayMostInspiring } from "../api/aiService"
import { readAiCache, writeAiCache } from "../api/aiCache"

export const useMostInspiring = () => {
    // Lazy-init from the per-day cache: on a warm visit the note is present on
    // the very first render, so the UI paints it instantly with no loading
    // flash. (A 404 is never cached, so notFound can't come from the cache.)
    const [inspiring, setInspiring] = useState(() =>
        readAiCache("most-inspiring")
    )
    const [loading, setLoading] = useState(
        () => readAiCache("most-inspiring") == null
    )
    const [notFound, setNotFound] = useState(false)

    const refresh = useCallback(async () => {
        // Cached for this visitor for today: no API call, no loading flicker.
        const cached = readAiCache("most-inspiring")
        if (cached) {
            setInspiring(cached)
            setNotFound(false)
            setLoading(false)
            return
        }
        setLoading(true)
        try {
            const data = await getYesterdayMostInspiring()
            setInspiring(data)
            setNotFound(false)
            // Success only: a 404 "no notes yet" must never be cached, or the
            // note would never show up once one appears.
            writeAiCache("most-inspiring", data)
        } catch (err) {
            if (err.response?.status === 404) {
                setNotFound(true)
            } else {
                console.error("Failed to load most inspiring note:", err)
            }
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        refresh()
    }, [refresh])

    return { inspiring, loading, notFound }
}
