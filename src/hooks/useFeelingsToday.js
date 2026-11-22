import { useState, useEffect, useCallback } from "react"
import { getFeelingsToday } from "../api/aiService"

export const useFeelingsToday = () => {
    const [feelings, setFeelings] = useState(null)
    const [loading, setLoading] = useState(true)

    const refresh = useCallback(async () => {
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

    return { feelings, loading }
}
