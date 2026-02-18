/**
 * CareerRoadmapPdf — Premium Codebasics-branded PDF template.
 *
 * RENDERING ONLY — no business logic. All data comes from PlanResult.
 *
 * Structure:
 *   Page 1  — Cover (logo, title, greeting, metadata, watermark)
 *   Page 2  — Summary (stats, "Why this plan for you")
 *   Page 3+ — Content (weekly roadmap with module cards)
 */
import React from "react";
import {
    Document,
    Page,
    Text,
    View,
    Image,
    Link,
    StyleSheet,
    pdf,
} from "@react-pdf/renderer";
import { type PlanResult, type Phase } from "@/lib/types";
import { type Chapter } from "@/lib/bootcampData";
import { COLORS, FONTS, SIZES, SPACING, CARD } from "../designTokens";

// ─── Types ───────────────────────────────────────────────────────────

export type PdfUserInfo = {
    name: string;
    email: string;
};

export type PdfMeta = {
    targetRoleLabel: string;
    durationLabel: string;
    weeklyHoursLabel: string;
    sourceLabel?: string;
};

export type PdfInput = {
    user: PdfUserInfo;
    plan: PlanResult;
    meta: PdfMeta;
};

// ─── Constants ───────────────────────────────────────────────────────

const MAX_TOPICS = 6;         // Show at most 6 bullet topics per module
const MAX_RESOURCES = 3;      // Show at most 3 resource links per module
const isNode = typeof process !== "undefined" && process.versions != null && process.versions.node != null;
const LOGO_PATH = isNode ? `${process.cwd()}/public/logo.png` : "/logo.png";
const SITE_URL = "https://codebasics.io";
const COPYRIGHT = "© Codebasics";

// ─── Styles ──────────────────────────────────────────────────────────

const s = StyleSheet.create({
    // ── Shared page base
    page: {
        fontFamily: FONTS.body,
        backgroundColor: COLORS.background,
        paddingHorizontal: SPACING.pageH,
        paddingVertical: SPACING.pageV,
        paddingBottom: 60, // space for fixed footer
        color: COLORS.text,
        fontSize: SIZES.body,
        lineHeight: 1.5,
    },

    // ── Cover Page ──────────────────────────────────────────────────
    coverPage: {
        fontFamily: FONTS.body,
        backgroundColor: COLORS.background,
        paddingHorizontal: SPACING.pageH,
        paddingVertical: SPACING.pageV,
        color: COLORS.text,
        flexDirection: "column",
    },
    coverContent: {
        flex: 1,
        justifyContent: "center", // Vertically center content if short
        gap: SPACING.xl,
    },
    logo: {
        width: 140,
        marginBottom: SPACING.md,
    },
    coverTitleBlock: {
        marginBottom: SPACING.lg,
    },
    coverTitle: {
        fontSize: SIZES.coverTitle,
        fontFamily: FONTS.heading,
        fontWeight: 700,
        color: COLORS.dark,
        lineHeight: 1,
        marginBottom: SPACING.sm,
    },
    coverSubtitle: {
        fontSize: SIZES.coverSubtitle,
        color: COLORS.navy,
        letterSpacing: 0.5,
    },
    greetingBlock: {
        marginBottom: SPACING.xl,
    },
    greetingText: {
        fontSize: SIZES.coverGreeting,
        color: COLORS.textSecondary,
        lineHeight: 1.6,
        marginBottom: SPACING.sm,
    },
    greetingName: {
        fontWeight: 600,
        color: COLORS.text,
    },
    // Metadata chips row
    chipsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: SPACING.md,
    },
    chip: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.backgroundAlt,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 100, // Pill shape
        paddingVertical: SPACING.xs + 2,
        paddingHorizontal: SPACING.lg,
    },
    chipLabel: {
        fontSize: SIZES.small,
        color: COLORS.muted,
        marginRight: SPACING.xs,
        fontWeight: 500,
    },
    chipValue: {
        fontSize: SIZES.small,
        fontWeight: 700,
        color: COLORS.navy,
        fontFamily: FONTS.heading,
    },
    // Plan Preview Strip
    previewSection: {
        marginTop: SPACING.xxl,
        paddingTop: SPACING.xl,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderLight,
    },
    previewTitle: {
        fontSize: SIZES.small,
        color: COLORS.muted,
        textTransform: "uppercase",
        letterSpacing: 1,
        marginBottom: SPACING.md,
        fontWeight: 700,
    },
    previewGrid: {
        flexDirection: "row",
        gap: SPACING.md,
    },
    previewCard: {
        flex: 1,
        backgroundColor: COLORS.backgroundAlt,
        borderRadius: 6,
        padding: SPACING.md,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    previewWeek: {
        fontSize: SIZES.nano,
        color: COLORS.primary,
        fontWeight: 700,
        marginBottom: 4,
        textTransform: "uppercase",
    },
    previewName: {
        fontSize: SIZES.body,
        color: COLORS.dark,
        fontWeight: 600,
        marginBottom: 2,
    },
    // Watermark
    watermark: {
        position: "absolute",
        bottom: 80,
        right: 40,
        fontSize: 64,
        color: COLORS.dark,
        opacity: 0.03,
        fontFamily: FONTS.heading,
        fontWeight: 700,
        letterSpacing: 4,
        zIndex: -1,
    },
    // Cover footer
    coverFooter: {
        position: "absolute",
        bottom: SPACING.pageV,
        left: SPACING.pageH,
        right: SPACING.pageH,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        paddingTop: SPACING.md,
    },
    footerText: {
        fontSize: SIZES.nano,
        color: COLORS.muted,
    },
    footerLink: {
        fontSize: SIZES.nano,
        color: COLORS.primary,
        textDecoration: "none",
    },

    // ── Summary Page ────────────────────────────────────────────────
    summaryTitle: {
        fontSize: SIZES.sectionTitle,
        fontFamily: FONTS.heading,
        fontWeight: 700,
        color: COLORS.dark,
        marginBottom: SPACING.xl,
    },
    statsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12, // Strict 12px gap
        marginBottom: SPACING.xl,
    },
    statCard: {
        width: "48%", // 2-column grid allowing for gap
        backgroundColor: COLORS.backgroundAlt,
        borderWidth: CARD.borderWidth,
        borderColor: CARD.borderColor,
        borderRadius: CARD.borderRadius,
        paddingVertical: SPACING.lg,
        paddingHorizontal: SPACING.lg,
        alignItems: "center",
        justifyContent: "center",
    },
    statValue: {
        fontSize: SIZES.statValue,
        fontFamily: FONTS.heading,
        fontWeight: 700,
        color: COLORS.primary,
        marginBottom: 4,
    },
    statLabel: {
        fontSize: SIZES.statLabel,
        color: COLORS.muted,
        textTransform: "uppercase" as const,
        letterSpacing: 1,
        textAlign: "center",
        fontWeight: 600,
    },
    whySection: {
        marginTop: SPACING.lg,
        paddingTop: SPACING.lg,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderLight,
    },
    whyTitle: {
        fontSize: SIZES.weekTitle,
        fontFamily: FONTS.heading,
        fontWeight: 700,
        color: COLORS.dark,
        marginBottom: SPACING.md,
    },
    whyItem: {
        flexDirection: "row",
        marginBottom: SPACING.sm,
    },
    whyBullet: {
        fontSize: SIZES.body,
        color: COLORS.accent,
        marginRight: SPACING.sm,
        lineHeight: 1.5,
    },
    whyText: {
        fontSize: SIZES.body,
        color: COLORS.textSecondary,
        lineHeight: 1.5,
        flex: 1,
    },

    // ── Content Pages ───────────────────────────────────────────────
    // Week header row
    weekHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: SPACING.md,
        marginTop: SPACING.xl,
        paddingBottom: SPACING.sm,
        borderBottomWidth: 1, // Thinner cleaner line
        borderBottomColor: COLORS.border,
    },
    weekBadge: {
        fontSize: 10,
        fontFamily: FONTS.heading,
        fontWeight: 700,
        color: COLORS.background,
        backgroundColor: COLORS.primary,
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 4,
        marginRight: SPACING.md,
    },
    weekName: {
        fontSize: SIZES.weekTitle,
        fontFamily: FONTS.heading,
        fontWeight: 700,
        color: COLORS.dark,
        flex: 1,
    },
    weekDuration: {
        fontSize: SIZES.small,
        color: COLORS.muted,
        fontWeight: 600,
        backgroundColor: COLORS.backgroundAlt,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
    },

    // Module card
    moduleCard: {
        backgroundColor: COLORS.backgroundAlt,
        borderWidth: CARD.borderWidth,
        borderColor: CARD.borderColor,
        borderRadius: CARD.borderRadius,
        padding: CARD.padding,
        marginBottom: SPACING.md,
    },
    moduleTitle: {
        fontSize: SIZES.moduleTitle,
        fontWeight: 600,
        color: COLORS.text,
        marginBottom: SPACING.sm,
    },
    moduleMeta: {
        flexDirection: "row",
        gap: SPACING.sm,
        marginBottom: SPACING.md,
    },
    badge: {
        fontSize: SIZES.nano,
        color: COLORS.primaryDark,
        backgroundColor: COLORS.blueTint,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 4,
        fontWeight: 600,
    },
    projectBadge: {
        fontSize: SIZES.nano,
        color: COLORS.successDark,
        backgroundColor: COLORS.greenTint,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 4,
        fontWeight: 600,
    },
    topicsList: {
        marginTop: SPACING.xs,
        paddingLeft: SPACING.xs,
    },
    topicItem: {
        flexDirection: "row",
        marginBottom: 4,
    },
    topicBullet: {
        fontSize: SIZES.body,
        color: COLORS.primary,
        marginRight: SPACING.sm,
        lineHeight: 1.4,
    },
    topicText: {
        fontSize: SIZES.body,
        color: COLORS.textSecondary,
        lineHeight: 1.4,
        flex: 1,
    },
    moreText: {
        fontSize: SIZES.small,
        color: COLORS.muted,
        marginTop: 4,
        paddingLeft: SPACING.lg,
    },
    // Resources
    resourcesSection: {
        marginTop: SPACING.md,
        paddingTop: SPACING.sm,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderLight,
        flexDirection: "row",
        gap: SPACING.lg,
        flexWrap: "wrap",
    },
    resourceLink: {
        fontSize: SIZES.small,
        color: COLORS.primary,
        textDecoration: "none",
        fontWeight: 500,
    },

    // ── Fixed elements ──────────────────────────────────────────────
    pageNumber: {
        position: "absolute",
        bottom: 24,
        left: 0,
        right: 0,
        fontSize: SIZES.nano,
        color: COLORS.muted,
        textAlign: "center",
    },
    contentFooter: {
        position: "absolute",
        bottom: 24,
        left: SPACING.pageH,
        fontSize: SIZES.nano,
        color: COLORS.border,
    },
});

// ─── Sub-Components ──────────────────────────────────────────────────

function MetadataChip({ label, value }: { label: string; value: string }) {
    return (
        <View style={s.chip}>
            <Text style={s.chipLabel}>{label}</Text>
            <Text style={s.chipValue}>{value}</Text>
        </View>
    );
}

function StatCard({ value, label }: { value: string; label: string }) {
    return (
        <View style={s.statCard}>
            <Text style={s.statValue}>{value}</Text>
            <Text style={s.statLabel}>{label}</Text>
        </View>
    );
}

function PlanPreviewCard({ phase }: { phase: Phase }) {
    return (
        <View style={s.previewCard}>
            <Text style={s.previewWeek}>{phase.displayLabel}</Text>
            {/* Removed numberOfLines to fix lint error; text will wrap if too long */}
            <Text style={s.previewName}>
                {phase.name}
            </Text>
            <Text style={{ fontSize: 9, color: COLORS.muted }}>
                {phase.durationWeeks} week{phase.durationWeeks !== 1 ? "s" : ""}
            </Text>
        </View>
    );
}

// ... existing ModuleCard code can stay mostly the same ...
// ... I will skip redefining ModuleCard here unless I changed it significantly (I did update styles but the component logic is below) ...

// Wait, I need to output the components too since I updated the styles extensively.

function ModuleCard({ chapter }: { chapter: Chapter }) {
    const visibleTopics = chapter.topics.slice(0, MAX_TOPICS);
    const extraCount = chapter.topics.length - MAX_TOPICS;
    const visibleResources = (chapter.resources || []).slice(0, MAX_RESOURCES);

    return (
        <View style={s.moduleCard}>
            <Text style={s.moduleTitle}>{chapter.title}</Text>

            <View style={s.moduleMeta}>
                <Text style={s.badge}>
                    {chapter.durationWeeks === 1
                        ? "1 week"
                        : `${chapter.durationWeeks} weeks`}
                </Text>
                {chapter.isProject && <Text style={s.projectBadge}>Project</Text>}
                {chapter.isInternship && <Text style={s.projectBadge}>Internship</Text>}
            </View>

            {visibleTopics.length > 0 && (
                <View style={s.topicsList}>
                    {visibleTopics.map((topic, i) => (
                        <View key={i} style={s.topicItem}>
                            <Text style={s.topicBullet}>•</Text>
                            <Text style={s.topicText}>{topic}</Text>
                        </View>
                    ))}
                    {extraCount > 0 && (
                        <Text style={s.moreText}>+ {extraCount} more topics</Text>
                    )}
                </View>
            )}

            {visibleResources.length > 0 && (
                <View style={s.resourcesSection}>
                    {visibleResources.map((res, i) => (
                        <Link key={i} src={res.url} style={s.resourceLink}>
                            ↗ {res.label}
                        </Link>
                    ))}
                </View>
            )}
        </View>
    );
}

function WeekSection({ phase }: { phase: Phase }) {
    return (
        <View>
            <View style={s.weekHeader}>
                <Text style={s.weekBadge}>{phase.displayLabel}</Text>
                <Text style={s.weekName}>{phase.name}</Text>
                {phase.durationWeeks > 0 && (
                    <Text style={s.weekDuration}>{phase.formattedDuration}</Text>
                )}
            </View>
            {phase.chapters.map((ch) => (
                <ModuleCard key={ch.id} chapter={ch} />
            ))}
        </View>
    );
}

// ─── Cover Page ──────────────────────────────────────────────────────

function CoverPage({ user, plan, meta }: PdfInput) {
    const firstName = user.name.split(" ")[0];
    // Take first 3 phases for preview, or fewer if short plan
    const previewPhases = plan.phases.slice(0, 3);

    return (
        <Page size="A4" style={s.coverPage}>
            <View style={s.coverContent}>
                <View>
                    {/* Logo */}
                    <Image src={LOGO_PATH} style={s.logo} />

                    {/* Title */}
                    <View style={s.coverTitleBlock}>
                        <Text style={s.coverTitle}>Your Career</Text>
                        <Text style={s.coverTitle}>Roadmap</Text>
                        <Text style={s.coverSubtitle}>
                            Personalized Learning Plan · {meta.targetRoleLabel}
                        </Text>
                    </View>

                    {/* Greeting */}
                    <View style={s.greetingBlock}>
                        <Text style={s.greetingText}>
                            Hello <Text style={s.greetingName}>{firstName}</Text>,
                        </Text>
                        <Text style={s.greetingText}>
                            We’ve analyzed your background and goals to create this path.
                            It’s designed to be practical, project-based, and efficient.
                        </Text>
                    </View>

                    {/* Metadata chips */}
                    <View style={s.chipsRow}>
                        <MetadataChip label="Goal" value={meta.targetRoleLabel} />
                        <MetadataChip label="Est. Time" value={meta.durationLabel} />
                        <MetadataChip label="Pace" value={meta.weeklyHoursLabel} />
                    </View>
                </View>

                {/* Plan Preview Strip (fills dead space) */}
                {previewPhases.length > 0 && (
                    <View style={s.previewSection}>
                        <Text style={s.previewTitle}>Starting Steps</Text>
                        <View style={s.previewGrid}>
                            {previewPhases.map((phase) => (
                                <PlanPreviewCard key={phase.id} phase={phase} />
                            ))}
                        </View>
                    </View>
                )}
            </View>

            {/* Watermark */}
            <Text style={s.watermark}>codebasics</Text>

            {/* Footer */}
            <View style={s.coverFooter}>
                <Text style={s.footerText}>{COPYRIGHT}</Text>
                <Link src={SITE_URL} style={s.footerLink}>
                    codebasics.io
                </Link>
            </View>
        </Page>
    );
}

// ─── Summary Page ────────────────────────────────────────────────────

function SummaryPage({ plan, meta }: { plan: PlanResult; meta: PdfMeta }) {
    // Flatten stats for grid
    const stats: { value: string; label: string }[] = [
        { value: String(plan.totalModules), label: "Modules" },
        { value: String(plan.projectCount), label: "Projects" },
        { value: meta.durationLabel, label: "Timeline" },
    ];

    if (plan.internshipCount > 0) {
        stats.push({ value: String(plan.internshipCount), label: "Internships" });
    }

    stats.push(
        { value: `${plan.hoursPerWeek}h/week`, label: "Commitment" },
        { value: String(plan.phases.length), label: "Weeks" },
    );

    return (
        <Page size="A4" style={s.page}>
            <Text style={s.summaryTitle}>Plan Summary</Text>

            {/* Stats grid */}
            <View style={s.statsGrid}>
                {stats.map((stat, i) => (
                    <StatCard key={i} value={stat.value} label={stat.label} />
                ))}
            </View>

            {/* Why this plan - closer to stats now */}
            {plan.whyThisPlan && plan.whyThisPlan.length > 0 && (
                <View style={s.whySection}>
                    <Text style={s.whyTitle}>Why This Plan for You</Text>
                    {plan.whyThisPlan.map((reason, i) => (
                        <View key={i} style={s.whyItem}>
                            <Text style={s.whyBullet}>▸</Text>
                            <Text style={s.whyText}>{reason}</Text>
                        </View>
                    ))}
                </View>
            )}

            {/* Fixed Footer Elements */}
            <Text
                style={s.pageNumber}
                render={({ pageNumber, totalPages }) =>
                    `${pageNumber} / ${totalPages}`
                }
                fixed
            />
            <Text style={s.contentFooter} fixed>
                {COPYRIGHT} · {SITE_URL}
            </Text>
        </Page>
    );
}

// ─── Content Pages ───────────────────────────────────────────────────

function ContentPages({ plan }: { plan: PlanResult }) {
    return (
        <Page size="A4" style={s.page} wrap>
            {plan.phases.map((phase) => (
                <WeekSection key={phase.id} phase={phase} />
            ))}

            {/* Page number */}
            <Text
                style={s.pageNumber}
                render={({ pageNumber, totalPages }) =>
                    `${pageNumber} / ${totalPages}`
                }
                fixed
            />
            <Text style={s.contentFooter} fixed>
                {COPYRIGHT} · {SITE_URL}
            </Text>
        </Page>
    );
}

// ─── Document ────────────────────────────────────────────────────────

export function CareerRoadmapPdf({ user, plan, meta }: PdfInput) {
    return (
        <Document
            title={`Career Roadmap — ${user.name}`}
            author="Codebasics"
            subject={`${meta.targetRoleLabel} Learning Roadmap`}
        >
            <CoverPage user={user} plan={plan} meta={meta} />
            <SummaryPage plan={plan} meta={meta} />
            <ContentPages plan={plan} />
        </Document>
    );
}

// ─── Public API ──────────────────────────────────────────────────────

/**
 * Generate a premium branded PDF as a Blob.
 * This is the single entry point — call from UI, not from engine.
 */
export async function generateBrandedPdf(input: PdfInput): Promise<Blob> {
    const doc = <CareerRoadmapPdf {...input} />;
    const blob = await pdf(doc).toBlob();
    return blob;
}
