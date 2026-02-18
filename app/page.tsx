"use client";

import { useState, useMemo, useEffect } from "react";
import { Target, TrendingUp, BookOpen, Award, Briefcase, Zap, Rocket, Users, Youtube, Linkedin, Instagram, Facebook, Twitter, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { generatePlan } from "@/lib/generatePlan"; // PlanInput removed as it's in types
import { INITIAL_EXPERIENCE, type ExperienceState, type PlanResult, type PlanInput } from "@/lib/types";
import type { SyllabusData } from "@/lib/syllabusTypes";
import {
    LEARNER_TYPES,
    BACKGROUND_OPTIONS,
    EXPERIENCE_OPTIONS,
    GOALS,
    CAREER_OUTCOMES,
    AVAILABILITY_OPTIONS,
    LEARNING_PREFERENCES,
    REAL_WORLD_APPS
} from "@/lib/stepOptions";
import { AnimatePresence } from "framer-motion";
import ProgressBar from "@/components/planner/ProgressBar";
import SelectionStep from "@/components/planner/SelectionStep";
import ExperienceStep from "@/components/planner/ExperienceStep"; // Assuming this handles the checklist
import RoadmapResult from "@/components/planner/RoadmapResult";
import { Button } from "@/components/ui/button";

// NEW STEPS:
// 1. Structure (Learner Type)
// 2. Background
// 3. Experience (Checklist)
// 4. Target Goal
// 5. Career Outcome
// 6. Availability
// 7. Learning Preference
// 8. Application
// 

const TOTAL_STEPS = 8;

const STORAGE_VERSION = 1;

export default function BootcampPlanner() {
    const [step, setStep] = useState(1);
    const [showPlan, setShowPlan] = useState(false);

    // State form inputs
    const [learnerType, setLearnerType] = useState("");
    const [background, setBackground] = useState("");
    const [experience, setExperience] = useState<ExperienceState>(INITIAL_EXPERIENCE);
    const [goal, setGoal] = useState("");
    const [careerOutcome, setCareerOutcome] = useState("");
    const [availability, setAvailability] = useState("");
    const [learningPreference, setLearningPreference] = useState("");
    const [realWorldApp, setRealWorldApp] = useState("");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");

    const [syllabus, setSyllabus] = useState<SyllabusData | null>(null);

    useEffect(() => {
        async function fetchSyllabus() {
            setSyllabus(null);
            try {
                const res = await fetch(`/api/syllabus?type=${learnerType}`);
                if (res.ok) {
                    const data: SyllabusData = await res.json();
                    setSyllabus(data);
                }
            } catch {
                // Silently fail
            }
        }
        if (learnerType) {
            fetchSyllabus();
        }
    }, [learnerType]);



    useEffect(() => {
        async function fetchSyllabus() {
            setSyllabus(null);
            try {
                const res = await fetch(`/api/syllabus?type=${learnerType}`);
                if (res.ok) {
                    const data: SyllabusData = await res.json();
                    setSyllabus(data);
                }
            } catch {
                // Silently fail
            }
        }
        if (learnerType) {
            fetchSyllabus();
        }
    }, [learnerType]);

    const plan: PlanResult | null = useMemo(() => {
        if (!showPlan || !syllabus) return null;

        const input: PlanInput = {
            learnerType,
            background,
            goal,
            careerOutcome,
            availability,
            learningPreference,
            realWorldApp,
            experience,
            syllabusChapters: syllabus.chapters,
            syllabusSubjects: syllabus.subjects,
        };

        return generatePlan(input);
    }, [showPlan, learnerType, background, goal, careerOutcome, availability,
        learningPreference, realWorldApp, experience, syllabus]);



    const goBack = step > 1 ? () => setStep(step - 1) : undefined;
    const goNext = (nextStep: number) => () => setStep(nextStep);

    const handleReset = () => {
        setShowPlan(false);
        setStep(1);
        setLearnerType("");
        setBackground("");
        setExperience(INITIAL_EXPERIENCE);
        setGoal("");
        setCareerOutcome("");
        setAvailability("");
        setLearningPreference("");
        setRealWorldApp("");
        setName("");
        setEmail("");
    };

    // Step Configuration
    // Note: Experience Step (3) is handled specially in renderStep
    const stepConfig = [
        { id: 1, title: "How would you like to structure your journey?", icon: <Target className="text-purple-600" />, options: LEARNER_TYPES, value: learnerType, setter: setLearnerType, columns: 1 as const },
        { id: 2, title: "Current Background", icon: <Users className="text-blue-500" />, options: BACKGROUND_OPTIONS, value: background, setter: setBackground, columns: 1 as const },
        { id: 3, title: "Prior Experience", isSpecial: true }, // Placeholder for checklist
        { id: 4, title: "Target Goal", icon: <Target className="text-green-500" />, options: GOALS, value: goal, setter: setGoal, columns: 1 as const },
        { id: 5, title: "Career Outcome", icon: <Award className="text-orange-500" />, options: CAREER_OUTCOMES, value: careerOutcome, setter: setCareerOutcome, columns: 1 as const },
        { id: 6, title: "Weekly Availability", icon: <Clock className="text-purple-500" />, options: AVAILABILITY_OPTIONS, value: availability, setter: setAvailability },
        { id: 7, title: "Learning Preference", icon: <TrendingUp className="text-yellow-500" />, options: LEARNING_PREFERENCES, value: learningPreference, setter: setLearningPreference },
        { id: 8, title: "Application Focus", icon: <Rocket className="text-cyan-500" />, options: REAL_WORLD_APPS, value: realWorldApp, setter: setRealWorldApp, columns: 1 as const },
    ];

    const renderStep = () => {
        // Special case for Experience Step (3)
        if (step === 3) {
            return (
                <ExperienceStep
                    key="step-3"
                    experience={experience}
                    onChange={setExperience}
                    onBack={goBack || (() => { })} // Provide no-op if undefined (though Step 3 always has back)
                    onGenerate={() => setStep(4)}
                    goal={goal}
                    profile={background}
                    nextLabel="Continue →"
                />
            );
        }

        const cfg = stepConfig.find(c => c.id === step);
        if (!cfg || cfg.isSpecial) return null;

        // Special case for LAST step (8) to trigger Plan Generation
        const isLastStep = step === TOTAL_STEPS;
        const handleNext = isLastStep ? () => setShowPlan(true) : goNext(step + 1);

        // Safe fallback for potentially undefined props (though logic ensures they exist for non-special steps)
        const safeOptions = cfg.options ?? [];
        const safeSetter = cfg.setter ?? (() => { });

        return (
            <SelectionStep
                key={`step-${step}`}
                title={cfg.title}
                icon={cfg.icon}
                options={safeOptions}
                selected={cfg.value ?? ""}
                onSelect={safeSetter}
                columns={cfg.columns ?? 2}
                onBack={goBack}
                onNext={handleNext}
                nextLabel={isLastStep ? "Generate Roadmap →" : "Continue →"}
            />
        );
    };

    return (
        <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
            {/* LEFT PANEL - THE GUIDE (Desktop Only) */}
            <aside className="hidden lg:flex w-[40%] bg-slate-900 text-white relative flex-col justify-between p-12 overflow-hidden">
                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-indigo-600/20 rounded-full blur-[100px] translate-y-1/3 -translate-x-1/3" />

                {/* Content */}
                <div className="flex-1 flex flex-col relative z-10">
                    <div>
                        <img src="/logo.png" alt="Codebasics" className="h-10 mb-20 brightness-0 invert opacity-90" />

                        <div className="mb-12">
                            <h1 className="text-5xl font-extrabold tracking-tight leading-tight mb-6 font-[family-name:var(--font-outfit)]">
                                Career <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
                                    Navigator
                                </span>
                            </h1>
                            <div className="space-y-3 max-w-md">
                                <h2 className="text-2xl font-bold text-white leading-tight">
                                    Build your AI and Data Career with clarity.
                                </h2>
                                <p className="text-slate-400 text-lg leading-relaxed">
                                    Get a personalized roadmap tailored to your background, goals, and weekly schedule.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-4">
                                {[
                                    "Personalized to your experience level",
                                    "Structured around real-world projects",
                                    "Clear step-by-step learning timeline"
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center gap-3 text-slate-300">
                                        <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                        </div>
                                        <span>{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-auto pt-8 relative z-10">
                    <p className="text-[10px] text-slate-500/80 font-medium mb-4 uppercase tracking-wider">
                        Takes less than 2 minutes • Built on Industry Experience
                    </p>



                    {/* Trust Footer */}
                    <div className="pt-8 border-t border-white/10 flex flex-col gap-4">
                        <div className="flex items-center gap-3 text-sm text-slate-400">
                            <div className="flex -space-x-3">
                                {[
                                    "/learner1.jpg",
                                    "/learner2.jpg",
                                    "/learner3.jpg",
                                    "https://randomuser.me/api/portraits/men/32.jpg"
                                ].map((src, i) => (
                                    <img
                                        key={i}
                                        src={src}
                                        alt="Learner"
                                        className="w-10 h-10 rounded-full border-2 border-slate-900 object-cover"
                                    />
                                ))}
                            </div>
                            <span className="font-medium text-slate-300">Join 10,000+ learners achieving their goals</span>
                        </div>

                        {/* Socials */}
                        <div className="flex items-center gap-2">
                            {[
                                { Icon: Facebook, color: "hover:bg-blue-600", href: "https://www.facebook.com/codebasics" },
                                { Icon: Youtube, color: "hover:bg-red-600", href: "https://www.youtube.com/@codebasics" },
                                { Icon: Linkedin, color: "hover:bg-blue-700", href: "https://www.linkedin.com/company/codebasics" },
                                { Icon: Twitter, color: "hover:bg-sky-500", href: "https://twitter.com/codebasics" },
                                { Icon: Instagram, color: "hover:bg-gradient-to-tr hover:from-yellow-400 hover:via-red-500 hover:to-purple-500", href: "https://www.instagram.com/codebasics/" }
                            ].map((social, i) => (
                                <a
                                    key={i}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={cn(
                                        "w-8 h-8 rounded-md flex items-center justify-center text-white transition-all duration-300 bg-white/10 group",
                                        social.color
                                    )}
                                >
                                    <social.Icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </aside>

            {/* RIGHT PANEL - THE ACTION */}
            <main className="flex-1 flex flex-col relative overflow-y-auto">

                {/* Mobile Header */}
                <div className="lg:hidden p-6 bg-slate-900 text-white flex justify-between items-center sticky top-0 z-50">
                    <span className="font-bold text-lg font-[family-name:var(--font-outfit)]">Career Navigator</span>
                    <span className="bg-slate-800 px-3 py-1 rounded-full text-xs font-bold">Step {step}/{TOTAL_STEPS}</span>
                </div>

                <div className="flex-1 p-6 md:p-12 lg:p-20 flex flex-col justify-center max-w-4xl mx-auto w-full">
                    <AnimatePresence mode="wait">
                        {showPlan && plan ? (
                            <RoadmapResult
                                key="roadmap"
                                plan={plan}
                                goalLabel={GOALS.find(g => g.id === goal)?.name ?? ""}
                                learnerType={learnerType}
                                onReset={handleReset}

                            />
                        ) : (
                            <div className="w-full">
                                {!showPlan && <div className="mb-8 lg:hidden"><ProgressBar currentStep={step} totalSteps={TOTAL_STEPS} /></div>}



                                {renderStep()}
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
}
