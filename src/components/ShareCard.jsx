import { forwardRef } from "react"
import dayLettrLogo from "../assets/daylettr-logo.png"
import { CARD_W, CARD_H, THEMES } from "../utils/shareCardConfig"

// System-font stacks: Georgia is metric-compatible with Gelasio (the
// design font), so the card looks the same on Android, where Georgia does
// not exist. No @fontsource — keeps the bundle free of webfont CSS.
const SERIF = "Georgia, 'Times New Roman', serif"
const SANS = "Inter, system-ui, sans-serif"

const LOGO_SRC = dayLettrLogo
// Dark card needs a light logo. null = invert LOGO_SRC with a CSS filter
// (needs a transparent PNG). Or set a white logo asset here instead.
const LOGO_SRC_DARK = null
const SITE = "daylettr-frontend.com"

// Shrink long notes so they stay inside the card (notes max out at 300 chars).
const quoteSize = (text) =>
    text.length <= 40 ? 44 : text.length <= 100 ? 36 : text.length <= 180 ? 32 : 28

/**
 * Fixed 1080x1440 (3:4) share card in the light or dark design.
 * Rendered off-screen by RevealNote / FeaturedNote and captured by
 * modern-screenshot. No motion, no responsive classes: the snapshot must
 * be identical on every capture.
 */
export const ShareCard = forwardRef(function ShareCard({ content, theme = "light" }, ref) {
    const t = THEMES[theme] ?? THEMES.light
    const useDarkLogo = theme === "dark" && LOGO_SRC_DARK
    const logoSrc = useDarkLogo ? LOGO_SRC_DARK : LOGO_SRC
    const logoFilter = theme === "dark" && !LOGO_SRC_DARK ? t.logoFilter : "none"

    return (
        <div
            ref={ref}
            style={{
                width: CARD_W,
                height: CARD_H,
                boxSizing: "border-box",
                background: t.bg,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: "190px 0 72px",
                overflow: "hidden",
            }}
        >
            <img
                src={logoSrc}
                alt=""
                style={{ width: 276, height: 138, objectFit: "contain", filter: logoFilter }}
            />

            <div
                style={{
                    marginTop: 64,
                    fontFamily: SERIF,
                    fontSize: 54,
                    lineHeight: 1.1,
                    color: t.title,
                }}
            >
                Daylettr
            </div>

            <div
                style={{
                    marginTop: 100,
                    width: 800,
                    minHeight: 340,
                    boxSizing: "border-box",
                    padding: "48px 46px 40px",
                    display: "flex",
                    flexDirection: "column",
                    background: t.cardBg,
                    border: `2px solid ${t.cardBorder}`,
                    borderRadius: 30,
                    boxShadow: t.cardShadow,
                }}
            >
                <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                    <p
                        style={{
                            margin: 0,
                            fontFamily: SERIF,
                            fontStyle: "italic",
                            fontSize: quoteSize(content),
                            lineHeight: 1.5,
                            color: t.quote,
                            whiteSpace: "pre-wrap",
                            overflowWrap: "anywhere",
                        }}
                    >
                        “{content}”
                    </p>
                </div>
                <div
                    style={{
                        marginTop: 28,
                        textAlign: "right",
                        fontFamily: SANS,
                        fontSize: 25,
                        color: t.muted,
                    }}
                >
                    — An anonymous note on Daylettr
                </div>
            </div>

            <div style={{ flex: 1 }} />

            <div
                style={{
                    padding: "14px 36px",
                    border: `2px solid ${t.pillBorder}`,
                    background: t.pillBg,
                    borderRadius: 999,
                    fontFamily: SANS,
                    fontWeight: 500,
                    fontSize: 26,
                    color: t.pillText,
                }}
            >
                {SITE}
            </div>
            <div
                style={{
                    marginTop: 20,
                    fontFamily: SANS,
                    fontSize: 22,
                    color: t.tagline,
                }}
            >
                Reveal one note. Write one note. Keep the chain going.
            </div>
        </div>
    )
})
