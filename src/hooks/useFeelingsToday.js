import { useState, useEffect, useCallback } from "react"
import { getFeelingsToday } from "../api/aiService"

// Live count: no client-side cache. The endpoint is a cheap deterministic
// lexicon scan (no LLM, no server-side daily freeze), so every visit reflects
// notes posted today — including ones written in other browsers or by other
// users after this one loaded.
export const useFeelingsToday = () => {
    const [feelings, setFeelings] = useState(null)
    const [loading, setLoading] = useState(true)

    const refresh = useCallback(async () => {
        setLoading(true)
        try {
            const data = await getFeelingsToday()
            setFeelings(data)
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
