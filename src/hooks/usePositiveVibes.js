import { useState, useEffect, useCallback } from "react"
import { getPositiveVibes } from "../api/aiService"

export const usePositiveVibes = () => {
    const [vibes, setVibes] = useState(null)
    const [loading, setLoading] = useState(true)

    const refresh = useCallback(async () => {
        try {
            const data = await getPositiveVibes()
            setVibes(data)
        } catch (err) {
            console.error("Failed to load positive vibes:", err)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        refresh()
    }, [refresh])

    return { vibes, loading }
}
