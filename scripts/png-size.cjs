// One-off: print PNG dimensions for candidate logo files (big-endian width/height at byte offset 16/20).
const fs = require("fs")
const path = require("path")

const files = [
    path.join(__dirname, "..", "src", "assets", "daylettr-logo.png"),
    path.join(__dirname, "..", "public", "daylettr-logo.png"),
    path.join(__dirname, "..", "..", "old_logo.png"),
    path.join(__dirname, "..", "..", "Gemini_Generated_Image.png"),
    path.join(__dirname, "..", "..", "daylettr-frontend", "public", "vite.svg"),
]

for (const f of files) {
    if (!fs.existsSync(f)) {
        console.log(`MISSING  ${f}`)
        continue
    }
    const buf = fs.readFileSync(f)
    const w = buf.readUInt32BE(16)
    const h = buf.readUInt32BE(20)
    console.log(`${w}x${h}  ratio=${(w / h).toFixed(3)}  ${f}`)
}
