import { useState, useEffect, useCallback } from "react"
import { getYesterdayMostInspiring } from "../api/aiService"

export const useMostInspiring = () => {
    const [inspiring, setInspiring] = useState(null)
    const [loading, setLoading] = useState(true)
    const [notFound, setNotFound] = useState(false)

    const refresh = useCallback(async () => {
        try {
            const data = await getYesterdayMostInspiring()
            setInspiring(data)
            setNotFound(false)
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
