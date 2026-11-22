import { useState, useEffect, useCallback } from "react"
import { getMood } from "../api/aiService"

export const useMood = () => {
    const [mood, setMood] = useState(null)
    const [loading, setLoading] = useState(true)

    const refresh = useCallback(async () => {
        try {
            const data = await getMood()
            setMood(data)
        } catch (err) {
            console.error("Failed to load mood:", err)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        refresh()
    }, [refresh])

    return { mood, loading }
}
