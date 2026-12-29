const fs = require("fs")
const path = require("path")

function dims(p) {
    if (!fs.existsSync(p)) return "MISSING"
    const b = fs.readFileSync(p)
    return b.readUInt32BE(16) + "x" + b.readUInt32BE(20)
}

const root = path.resolve(__dirname, "..", "..")
const targets = [
    "daylettr-frontend/src/assets/daylettr-logo.png",
    "daylettr-frontend/public/daylettr-logo.png",
    "daylettr-frontend/public/vite.svg",
    "old_logo.png",
    "Gemini_Generated_Image.png",
]

for (const t of targets) {
    console.log(dims(path.join(root, t)), "->", t)
}
