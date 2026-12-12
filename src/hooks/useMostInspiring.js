import { useState, useEffect, useCallback } from "react"
import { getYesterdayMostInspiring } from "../api/aiService"
import { readAiCache, writeAiCache } from "../api/aiCache"

export const useMostInspiring = () => {
    const [inspiring, setInspiring] = useState(null)
    const [loading, setLoading] = useState(true)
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
