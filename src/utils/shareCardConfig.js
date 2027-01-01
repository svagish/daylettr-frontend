// Shared constants for the ShareCard design + capture pipeline.
// Kept out of ShareCard.jsx so the component file only exports components
// (react-refresh/only-export-components).

export const CARD_W = 1080
export const CARD_H = 1440 // 3:4 portrait
export const SCALE = 2 // exported PNG is 2160 x 2880

export const THEMES = {
    light: {
        bg: "#faf9f5",
        title: "#1f1f1f",
        cardBg: "#fefbee",
        cardBorder: "#f0e7c6",
        cardShadow: "0 10px 32px rgba(120, 100, 40, 0.10)",
        quote: "#1c1c1c",
        muted: "#6b6b68",
        pillBg: "#fdfdfb",
        pillBorder: "#d9d8d3",
        pillText: "#1f1f1f",
        tagline: "#8a8a85",
        logoFilter: "none",
    },
    dark: {
        bg: "#101011",
        title: "#ffffff",
        cardBg: "#1b1b20",
        cardBorder: "#2c2c33",
        cardShadow: "none",
        quote: "#ececef",
        muted: "#8d8d95",
        pillBg: "#17171a",
        pillBorder: "#3a3a41",
        pillText: "#f2f2f4",
        tagline: "#6f6f77",
        logoFilter: "invert(1) brightness(1.6)",
    },
}

export const themeBg = (theme) => (THEMES[theme] ?? THEMES.light).bg
