// Single source of truth for all motion in the app.
// Never write magic timing/variant numbers inline — import from here so every
// surface agrees. Three steps, each with one reserved use:
//   fast   -> hover / focus / tiny inline value swaps
//   normal -> content swaps: loading -> value, list item enter/exit
//   slow   -> full page / route transitions (the only "big" motion)

export const durations = {
    fast: 0.15,
    normal: 0.3,
    slow: 0.4,
}

export const eases = {
    out: "easeOut",
    inOut: "easeInOut",
}

export const variants = {
    // Whole-page enter/exit (used by PageTransition).
    page: {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -16 },
    },
    // Pure fade — the default for any loading -> value swap.
    fade: {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
    },
    // Fade + small rise — list items / inline blocks entering.
    rise: {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
    },
}
