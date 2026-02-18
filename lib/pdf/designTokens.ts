/**
 * PDF Design System — Codebasics Brand
 *
 * Contains all visual tokens for @react-pdf/renderer.
 * Decoupled from Tailwind / globals.css — PDF-only values.
 *
 * Colors: Codebasics palette (#3B82F6, #6F53C1, #181830, #D7EF3F)
 * Fonts:  Saira Condensed (headings) + Kanit (body)
 */

import { Font } from "@react-pdf/renderer";

// ─── Font Registration ───────────────────────────────────────────────
// Using local font files from public/fonts/ for reliable browser rendering.
// For Node.js (test scripts), we need absolute paths.

const isNode = typeof process !== "undefined" && process.versions != null && process.versions.node != null;
const fontPath = (filename: string) => {
    return isNode ? `${process.cwd()}/public/fonts/${filename}` : `/fonts/${filename}`;
};

Font.register({
    family: "SairaCondensed",
    fonts: [
        {
            src: fontPath("SairaCondensed-Regular.ttf"),
            fontWeight: 400,
        },
        {
            src: fontPath("SairaCondensed-Bold.ttf"),
            fontWeight: 700,
        },
    ],
});

Font.register({
    family: "Kanit",
    fonts: [
        {
            src: fontPath("Kanit-Regular.ttf"),
            fontWeight: 400,
        },
        {
            src: fontPath("Kanit-SemiBold.ttf"),
            fontWeight: 600,
        },
    ],
});

// Hyphenation callback — disable automatic hyphenation for cleaner text
Font.registerHyphenationCallback((word) => [word]);

// ─── Colors ──────────────────────────────────────────────────────────

export const COLORS = {
    // Brand primaries
    primary: "#3B82F6",        // Blue accent
    primaryDark: "#2563EB",    // Hover/darker blue
    accent: "#6F53C1",         // Purple accent
    highlight: "#D7EF3F",      // Highlight / lime
    navy: "#3F4C78",           // Navy muted
    dark: "#181830",           // Near-black dark

    // Surfaces
    background: "#FFFFFF",
    backgroundAlt: "#F8FAFC",  // Card backgrounds
    backgroundDark: "#0B0F19", // Dark mode surface

    // Text
    text: "#0F172A",           // Primary body text
    textSecondary: "#475569",  // Secondary text (slate-600)
    textOnDark: "#E5E7EB",     // Text on dark surfaces
    muted: "#64748B",          // De-emphasis

    // Borders
    border: "#E2E8F0",         // Slate-200
    borderLight: "#F1F5F9",    // Slate-100

    // Tints
    blueTint: "#EFF6FF",       // Blue-50
    greenTint: "#F0FDF4",      // Green-50
    purpleTint: "#F5F3FF",     // Violet-50
    highlightTint: "#F7FDE0",

    // Semantic
    success: "#22C55E",        // Green-500
    successDark: "#15803D",    // Green-700
} as const;

// ─── Typography ──────────────────────────────────────────────────────

export const FONTS = {
    heading: "SairaCondensed",      // Bold headings
    body: "Kanit",                  // Body text
    bodyBold: "Kanit",              // Semibold variant (use fontWeight: 600)
    fallback: "Helvetica",          // Built-in fallback
} as const;

export const SIZES = {
    // Cover page
    coverTitle: 42,
    coverSubtitle: 18,
    coverGreeting: 14,

    // Content pages
    sectionTitle: 24,
    weekTitle: 16,
    moduleTitle: 12,

    // Body
    body: 10,
    small: 9,
    nano: 8,

    // Stats
    statValue: 24,
    statLabel: 9,
} as const;

// ─── Spacing ─────────────────────────────────────────────────────────

export const SPACING = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    xxxl: 40,
    pageH: 40,   // Horizontal page padding
    pageV: 40,   // Vertical page padding
} as const;

// ─── Card Presets ────────────────────────────────────────────────────

export const CARD = {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.backgroundAlt,
    padding: SPACING.lg, // Standard card padding
    paddingSm: SPACING.md,
} as const;

// ─── Filename Utilities ──────────────────────────────────────────────

/**
 * Sanitize a string for use in filenames.
 * Removes special chars, replaces spaces with underscores.
 */
export function sanitizeFilename(str: string): string {
    return str.replace(/[^a-zA-Z0-9\s-]/g, "").replace(/\s+/g, "_").trim();
}

/**
 * Generate a standardized PDF filename.
 * Format: Career_Roadmap_<FirstName>_<RoleLabel>.pdf
 */
export function pdfFilename(fullName: string, roleLabel: string): string {
    const firstName = sanitizeFilename(fullName.split(" ")[0]);
    const role = sanitizeFilename(roleLabel);
    return `Career_Roadmap_${firstName}_${role}.pdf`;
}
