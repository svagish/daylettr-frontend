import { useState, useEffect, useCallback } from "react"
import { getFeelingsToday } from "../api/aiService"
import { readAiCache, writeAiCache } from "../api/aiCache"

export const useFeelingsToday = () => {
    const [feelings, setFeelings] = useState(null)
    const [loading, setLoading] = useState(true)

    const refresh = useCallback(async () => {
        // Cached for this visitor for today: no API call, no loading flicker.
        const cached = readAiCache("feelings-today")
        if (cached) {
            setFeelings(cached)
            setLoading(false)
            return
        }
        setLoading(true)
        try {
            const data = await getFeelingsToday()
            setFeelings(data)
            writeAiCache("feelings-today", data)
        } catch (err) {
            console.error("Failed to load feelings today:", err)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        refresh()
    }, [refresh])

    return { feelings, loading, refresh }
}
