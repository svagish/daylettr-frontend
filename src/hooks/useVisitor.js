// returns visitorId of existing user or generates a new id for new user
import { useState } from "react"

// Lazy initializer: read/generate the id once on first render and persist
// it, instead of bootstrapping in an effect (no mount-time setState).
function getVisitorId() {
    let id = localStorage.getItem("daylettr_visitor_id")
    if (!id) {
        id = crypto.randomUUID()
        localStorage.setItem("daylettr_visitor_id", id)
    }
    return id
}

export const useVisitor = () => {
    const [visitorId] = useState(getVisitorId)
    return visitorId
}
