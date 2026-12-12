// Per-user, per-day client cache for the community AI stats.
//
// The backend freezes one value per feature per calendar day for the whole
// community; this cache only removes the redundant API call (and the
// loading flicker) on a reload. One entry per unique visitor per endpoint
// per day:
//   daylettr_ai:<endpoint>:<YYYY-MM-DD>:<visitorId>
// The calendar date in the key expires entries at midnight automatically.
// Only successful responses are stored — a 404 "no notes yet" must never
// be cached, or the note would never show up once one appears.

const VISITOR_KEY = "daylettr_visitor_id"

export const readAiCache = (endpoint) => {
    try {
        const raw = localStorage.getItem(
            `daylettr_ai:${endpoint}:${todayKey()}:${getVisitorId()}`
        )
        return raw ? JSON.parse(raw) : null
    } catch {
        return null
    }
}

export const writeAiCache = (endpoint, data) => {
    try {
        localStorage.setItem(
            `daylettr_ai:${endpoint}:${todayKey()}:${getVisitorId()}`,
            JSON.stringify(data)
        )
    } catch {
        // storage full or blocked — the cache is best-effort, fetching still works
    }
}

const getVisitorId = () => {
    // Same id as useVisitor(): read first, create if absent — both write the
    // same key, so whichever runs first wins and stays stable per browser.
    let id = localStorage.getItem(VISITOR_KEY)
    if (!id) {
        id = crypto.randomUUID()
        localStorage.setItem(VISITOR_KEY, id)
    }
    return id
}

const todayKey = () => {
    const d = new Date()
    const m = String(d.getMonth() + 1).padStart(2, "0")
    const day = String(d.getDate()).padStart(2, "0")
    return `${d.getFullYear()}-${m}-${day}`
}
