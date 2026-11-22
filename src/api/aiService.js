import axios from "axios"

/**
 * Community AI endpoints are public (no X-Visitor-Id needed), so this is a
 * plain axios instance — no visitor-id interceptor.
 */
export const aiApi = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api"
})

/**
 * @typedef {Object} MostInspiringNote
 * @property {string} messageId
 * @property {string} content
 * @property {string} reason
 * @property {number} ratingSum
 * @property {number} ratingCount
 */

/**
 * @typedef {Object} PositiveVibes
 * @property {string} message
 * @property {number} vibeLevel 1-5
 */

/**
 * @typedef {Object} FeelingsToday
 * @property {number} count
 * @property {string[]} feelings
 * @property {number} notesAnalyzed
 */

/**
 * @typedef {Object} Mood
 * @property {string} moodLabel
 * @property {string} summary
 * @property {number} positivityScore 0-100
 * @property {number} notesAnalyzed
 */

/**
 * Yesterday's most inspiring note.
 * @returns {Promise<MostInspiringNote>}
 */
export const getYesterdayMostInspiring = async () => {
    const response = await aiApi.get("/ai/yesterday-most-inspiring")
    return response.data
}

/**
 * A short warm "vibe check" of the community today.
 * @returns {Promise<PositiveVibes>}
 */
export const getPositiveVibes = async () => {
    const response = await aiApi.get("/ai/positive-vibes")
    return response.data
}

/**
 * The distinct feelings shared today.
 * @returns {Promise<FeelingsToday>}
 */
export const getFeelingsToday = async () => {
    const response = await aiApi.get("/ai/feelings-today")
    return response.data
}

/**
 * The internet's mood today.
 * @returns {Promise<Mood>}
 */
export const getMood = async () => {
    const response = await aiApi.get("/ai/mood")
    return response.data
}
