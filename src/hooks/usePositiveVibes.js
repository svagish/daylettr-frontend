import { useState, useEffect, useCallback } from "react"
import { getPositiveVibes } from "../api/aiService"
import { readAiCache, writeAiCache } from "../api/aiCache"

export const usePositiveVibes = () => {
    const [vibes, setVibes] = useState(null)
    const [loading, setLoading] = useState(true)

    const refresh = useCallback(async () => {
        // Cached for this visitor for today: no API call, no loading flicker.
        const cached = readAiCache("positive-vibes")
        if (cached) {
            setVibes(cached)
            setLoading(false)
            return
        }
        setLoading(true)
        try {
            const data = await getPositiveVibes()
            setVibes(data)
            writeAiCache("positive-vibes", data)
        } catch (err) {
            console.error("Failed to load positive vibes:", err)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        refresh()
    }, [refresh])

    return { vibes, loading, refresh }
}
