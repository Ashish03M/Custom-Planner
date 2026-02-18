import { Chapter } from "./bootcampData";
import { ExperienceState, PlanResult, Phase, PlanInput } from "./types";
import type { Subject } from "./syllabusTypes";
import { normalizeTitle } from "./normalizeTitle";

/**
 * Canonical mapping: ExperienceState key → syllabus tag category.
 * This is the SINGLE source of truth for which experience checkbox
 * maps to which syllabus subject category for skip logic.
 */
const EXPERIENCE_TO_CATEGORY: Record<string, string> = {
    python: 'python',
    sql: 'sql',
    statistics: 'statistics',
    ml: 'ml',
    dl: 'dl',
    nlp: 'nlp',
    genai: 'genai',
    mlops: 'mlops',
};

/** Phase names that indicate career/support phases (not learning modules) */
const CAREER_PHASE_KEYWORDS = ['online credibility', 'job assistance', 'interview', 'branding'];
const OPTIONAL_PHASE_KEYWORDS = ['sql (advanced)'];

// Helper to derive defaults if flags are missing (Backward Compatibility + UX Simplicity)
function deriveSkillFlags(background: string, input: PlanInput) {
    const isTech = ['tech-pro', 'software-dev', 'data-analyst', 'academic'].includes(background);
    const isDev = ['tech-pro', 'software-dev'].includes(background);

    // Default: Assume Python/basics known for Tech roles, unless explicitly set to false
    // If input.hasPythonBasics is defined, use it. Otherwise derive.
    const hasPythonBasics = input.hasPythonBasics ?? isTech;

    // DSA: Usually CS grads/devs know this. Analysts might not.
    // 'academic' might be Math major (no DSA). So stricter default.
    const hasDSABasics = input.hasDSABasics ?? isDev;

    // Git: Devs know it. Analysts might not.
    const hasGitBasics = input.hasgitBasics ?? isDev;

    // AI Intro: specific to this course. Usually assume No unless 'tech-pro' who might know it.
    // Actually, let's link it to Python Basics for simplicity in "Tech Pro" case, or strict false?
    // User request: "Prevent incorrect skipping". 
    // Let's assume 'tech-pro' knows AI basics (high level).
    const hasAIIntro = input.hasAIIntro ?? (background === 'tech-pro');

    return { hasPythonBasics, hasDSABasics, hasGitBasics, hasAIIntro };
}

function buildSubjectNameMap(subjects: Subject[]): Map<string, string> {
    return new Map(subjects.map(s => [s.id, s.name]));
}

function subjectName(ch: Chapter, nameMap: Map<string, string>): string {
    return nameMap.get(ch.subjectId) ?? ch.subjectId;
}

import { formatWeeks, weeksToMonths } from "./utils";

export function generatePlan(input: PlanInput): PlanResult {
    const {
        learnerType,
        goal, background, careerOutcome, learningPreference, availability,
        experience, syllabusChapters, syllabusSubjects
    } = input;

    const nameMap = buildSubjectNameMap(syllabusSubjects);
    let chapters: Chapter[] = [...syllabusChapters];
    const whyThisPlan: string[] = [];

    // ===== 0. FILTERING (SKIP LOGIC) =====
    // Derive effective flags from background AND ExperienceState
    const derived = deriveSkillFlags(background, input);

    // Merge: if user explicitly checked an experience box, force the flag true
    const hasPythonBasics = derived.hasPythonBasics || experience.python;
    const hasDSABasics = derived.hasDSABasics;
    const hasGitBasics = derived.hasGitBasics;
    const hasAIIntro = derived.hasAIIntro || experience.genai;

    // Build a set of categories the user claims knowledge of (from ExperienceState)
    const knownCategories = new Set<string>();
    for (const [expKey, checked] of Object.entries(experience)) {
        if (checked && EXPERIENCE_TO_CATEGORY[expKey]) {
            knownCategories.add(EXPERIENCE_TO_CATEGORY[expKey]);
        }
    }

    // Identify subjects to skip based on flags, tags, and experience
    const skippedSubjectIds = new Set<string>();
    const appliedSkips: { moduleId: string; reason: string; reasonCode: string; flagUsed: string; }[] = [];

    syllabusSubjects.forEach(sub => {
        const { tags } = sub; // Now typed — no `any` cast needed
        if (!tags) return;

        let shouldSkip = false;
        let reason = "";
        let reasonCode = "";
        let flagUsed = "";

        // Flag-based skips (backward compat)
        if (tags.category === 'python' && tags.level === 'intro' && hasPythonBasics) {
            shouldSkip = true;
            reason = "User has Python basics";
            reasonCode = "SKIP_PYTHON_BASIC";
            flagUsed = "hasPythonBasics";
        }
        if (tags.category === 'dsa' && tags.level === 'intro' && hasDSABasics) {
            shouldSkip = true;
            reason = "User has DSA basics";
            reasonCode = "SKIP_DSA_BASIC";
            flagUsed = "hasDSABasics";
        }
        if (tags.category === 'git' && tags.level === 'intro' && hasGitBasics) {
            shouldSkip = true;
            reason = "User has Git basics";
            reasonCode = "SKIP_GIT_BASIC";
            flagUsed = "hasGitBasics";
        }

        // Experience-state-based skip: if user checked the matching category
        if (tags.level === 'intro' && knownCategories.has(tags.category) && !shouldSkip) {
            shouldSkip = true;
            reason = `User marked ${tags.category} as known`;
            reasonCode = `SKIP_EXPERIENCE_${tags.category.toUpperCase()}`;
            flagUsed = `experience.${tags.category}`;
        }

        // Advanced Python: Tech Pro skips intermediate
        if (tags.category === 'python' && tags.level === 'intermediate' && hasPythonBasics && background === 'tech-pro') {
            shouldSkip = true;
            reason = "Tech Pro skips intermediate Python";
            reasonCode = "SKIP_PYTHON_INTERMEDIATE_TECH";
            flagUsed = "hasPythonBasics+background";
        }

        if (shouldSkip) {
            skippedSubjectIds.add(sub.id);
            appliedSkips.push({ moduleId: sub.id, reason, reasonCode, flagUsed });
        }
    });

    if (skippedSubjectIds.size > 0) {
        chapters = chapters.filter(ch => !skippedSubjectIds.has(ch.subjectId));
        whyThisPlan.push(`Skipped ${skippedSubjectIds.size} foundation modules based on your existing skills.`);
    }

    // --- MAPPING NEW INPUTS TO LOGIC ---

    // 1. Profile Category (Multiplier Logic)
    let profileMultiplier = 1.0;
    if (['beginner', 'student', 'non-tech', 'career-gap'].includes(background)) {
        profileMultiplier = 1.2; // Reduced from 1.5 to align better with labels
    } else if (['data-analyst', 'tech-pro', 'academic'].includes(background)) {
        profileMultiplier = 1.0; // Standard
    } else if (['software-dev', 'manager'].includes(background)) {
        profileMultiplier = 0.8; // Fast learners
    }

    // 2. Learning Preference Logic
    if (learningPreference === 'fast-track') {
        profileMultiplier *= 0.85;
        whyThisPlan.push("Applied 'Fast Track' pacing (accelerated).");
    } else if (learningPreference === 'comprehensive' || learningPreference === 'theory') {
        profileMultiplier *= 1.1; // Slightly more time for depth
        whyThisPlan.push("Allocated extra time for depth/theory.");
    }

    // 3. Bootcamp Specific Logic
    if (learnerType === 'bootcamp') {
        profileMultiplier *= 0.55;
        whyThisPlan.push("Applied Bootcamp Pacing (intensive/guided).");
    }

    // ===== 4. TIME ADJUSTMENTS (PROFILE) =====
    chapters = chapters.map(ch => {
        let duration = ch.durationWeeks * profileMultiplier;

        // Context-aware adjustments
        if (careerOutcome === 'job-search' && ch.isInternship) {
            duration *= 1.2; // Take internships seriously
        }

        // Normalize checks
        if (duration < 0.1) duration = 0.5; // Minimum 0.5 weeks

        return { ...ch, durationWeeks: parseFloat(duration.toFixed(1)) };
    });

    // ===== 5. AVAILABILITY FACTORS =====
    let hoursPerWeek = 15;
    let availabilityFactor = 1.0;

    if (availability === '3-5') {
        hoursPerWeek = 4;
        availabilityFactor = 2.8;
    } else if (availability === '5-10') {
        hoursPerWeek = 7.5;
        availabilityFactor = 1.2;
    } else if (availability === '10-20') {
        hoursPerWeek = 15;
        availabilityFactor = 0.75;
    } else if (availability === '20-30') {
        hoursPerWeek = 25;
        availabilityFactor = 0.5;
    } else if (availability === '30-40') {
        hoursPerWeek = 35;
        availabilityFactor = 0.4;
    } else if (availability === 'full-time') {
        hoursPerWeek = 40;
        availabilityFactor = 0.35;
    }

    // Apply availability factor to chapters
    chapters = chapters.map(ch => ({
        ...ch,
        durationWeeks: parseFloat((ch.durationWeeks * availabilityFactor).toFixed(1))
    }));

    // ===== 6. CONSTRUCT PHASES =====
    const phases: Phase[] = [];
    let phaseCounter = 0;
    syllabusSubjects.forEach(subject => {
        const subjectChapters = chapters.filter(ch => ch.subjectId === subject.id);
        if (subjectChapters.length > 0) {
            phaseCounter++;
            const phaseDuration = subjectChapters.reduce((sum, ch) => sum + ch.durationWeeks, 0);
            const rawName = subject.displayName || subject.name;
            const cleanName = normalizeTitle(rawName);
            const lowerName = cleanName.toLowerCase();

            phases.push({
                id: subject.id,  // STABLE IDENTITY
                name: cleanName, // normalized — no "Week N:" / "Module N:" prefix
                phaseIndex: phaseCounter,
                displayLabel: `Week ${phaseCounter}`,
                color: subject.color || "bg-gray-50 border-gray-200",
                chapters: subjectChapters,
                isCareerPhase: CAREER_PHASE_KEYWORDS.some(kw => lowerName.includes(kw)),
                isOptional: OPTIONAL_PHASE_KEYWORDS.some(kw => lowerName.includes(kw)),
                durationWeeks: phaseDuration,
                formattedDuration: formatWeeks(phaseDuration)
            });
        }
    });

    // ===== 7. CALCULATE TOTALS (Single Source of Truth) =====
    const projectCount = phases.reduce((sum, p) => sum + p.chapters.filter(ch => ch.isProject).length, 0);
    const internshipCount = phases.reduce((sum, p) => sum + p.chapters.filter(ch => ch.isInternship).length, 0);

    const finalTotalWeeks = chapters.reduce((sum, ch) => sum + ch.durationWeeks, 0);
    const estimatedMonths = weeksToMonths(finalTotalWeeks);

    // ===== 8. WARNING GENERATION =====
    const warnings: string[] = [];

    let expectedMaxMonths = 999;
    if (availability === '10-20') expectedMaxMonths = 8;
    else if (availability === '20-30') expectedMaxMonths = 6;
    else if (availability === '30-40') expectedMaxMonths = 5;
    else if (availability === 'full-time') expectedMaxMonths = 4;
    else if (availability === '5-10') expectedMaxMonths = 12;

    if (estimatedMonths > expectedMaxMonths) {
        warnings.push(`Your selections require ~${estimatedMonths} months. Adjust weekly hours or scope to fit your selected range.`);
    }

    return {
        phases,
        totalModules: phases.reduce((sum, p) => sum + p.chapters.length, 0),
        totalWeeks: parseFloat(finalTotalWeeks.toFixed(1)),
        estimatedMonths,
        hoursPerWeek: Math.round(hoursPerWeek),
        whyThisPlan,
        projectCount,
        internshipCount,
        warnings,
        diagnostics: {
            effectiveFlags: { hasPythonBasics, hasDSABasics, hasGitBasics, hasAIIntro },
            appliedSkips,
            syllabusVersion: "v2-tagged"
        }
    };
}
