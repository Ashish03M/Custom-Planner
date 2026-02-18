import { StepOption } from "./types";
import {
    Sprout, BookOpen, Repeat, Briefcase, Undo2,
    Code, BarChart3, GraduationCap, Building2, NotebookPen, Users, Pause,
    Target, Cpu, Sparkles, Settings, MessageSquare, Trophy,
    ArrowRightLeft, Banknote, TrendingUp, Rocket, Heart,
    Zap, Clock, FlaskConical,
    Hourglass, Footprints, Timer,
    Sun, AlarmClock, Calendar, Moon,
    FastForward, Search, Wrench, Book,
    Layers, Crosshair, Scale,
    Lightbulb, ClipboardList, Globe, Mic,
    Laptop, Building, ArrowUpRight, BookOpenCheck, Crown
} from "lucide-react";

const I = "w-6 h-6";

export const LEARNER_TYPES: StepOption[] = [
    {
        id: 'free',
        name: 'Independent Learning Path',
        desc: 'Build a personalized roadmap and learn with free resources.',
        icon: <BookOpenCheck className={`${I} text-green-500`} />
    },
    {
        id: 'bootcamp',
        name: 'Guided Career Track',
        desc: 'Structured career program with expert mentorship, live industry projects, and placement support.',
        subtext: 'For learners enrolled in or planning to join Codebasics Bootcamp.',
        icon: <Crown className={`${I} text-amber-500`} />
    }
];

// 1. TARGET GOAL (Kept as is - existing Step 4)
export const GOALS: StepOption[] = [
    { id: 'fullstack-ds', name: 'Full-Stack Data Scientist', desc: 'Master ML, DL, and GenAI', icon: <Target className={`${I} text-blue-600`} /> },
    { id: 'ml-engineer', name: 'ML Engineer', desc: 'Focus on ML and MLOps', icon: <Cpu className={`${I} text-green-600`} /> },
    { id: 'genai-specialist', name: 'GenAI Specialist', desc: 'Deep dive into LLMs and agents', icon: <Sparkles className={`${I} text-purple-500`} /> },
    { id: 'ai-engineer', name: 'AI Engineer', desc: 'Build & Deploy Scalable AI Systems', icon: <Settings className={`${I} text-gray-600`} /> },
    { id: 'nlp-engineer', name: 'NLP Engineer', desc: 'NLP and language models', icon: <MessageSquare className={`${I} text-pink-500`} /> }
];

// 2. BACKGROUND & EXPERIENCE (Merged: Profile + Current Role)
// Maps internally to: 'beginner', 'intermediate', 'professional' for logic
export const BACKGROUND_OPTIONS: StepOption[] = [
    { id: 'beginner', name: 'Complete Beginner', desc: 'No prior programming/data experience', icon: <Sprout className={`${I} text-green-500`} /> },
    { id: 'student', name: 'Student / Fresh Graduate', desc: 'Currently studying or recently graduated', icon: <GraduationCap className={`${I} text-amber-500`} /> },
    { id: 'software-dev', name: 'Software Developer', desc: 'Backend, Frontend, or Full-stack exp', icon: <Code className={`${I} text-blue-500`} /> },
    { id: 'data-analyst', name: 'Data / Business Analyst', desc: 'Working with data, SQL, or BI tools', icon: <BarChart3 className={`${I} text-cyan-500`} /> },
    { id: 'tech-pro', name: 'Working Professional (Tech)', desc: 'QA, Support, or other tech roles', icon: <Briefcase className={`${I} text-indigo-500`} /> },
    { id: 'non-tech', name: 'Non-Tech Professional', desc: 'Transitioning from other industries', icon: <Building2 className={`${I} text-gray-500`} /> },
    { id: 'career-gap', name: 'Returning to Workforce', desc: 'Restarting career after a break', icon: <Undo2 className={`${I} text-purple-500`} /> },
    { id: 'manager', name: 'Manager / Leadership', desc: 'Leading technical or non-tech teams', icon: <Users className={`${I} text-teal-600`} /> },
    { id: 'academic', name: 'Academic / Researcher', desc: 'Professor, PhD, or Researcher', icon: <BookOpen className={`${I} text-rose-500`} /> }
];

// 3. EXPERIENCE CHECKLIST (Kept as is - moved earlier)
export const EXPERIENCE_OPTIONS = [
    { key: 'python', label: 'Python Fundamentals', desc: 'Variables, loops, functions, OOP' },
    { key: 'sql', label: 'SQL Basics', desc: 'Queries, joins, database basics' },
    { key: 'statistics', label: 'Math & Stats', desc: 'Probability, distributions, hypothesis testing' },
    { key: 'ml', label: 'ML Basics', desc: 'Regression, classification, basic algorithms' },
    { key: 'dl', label: 'Deep Learning', desc: 'Neural Networks, CNNs, RNNs' },
    { key: 'nlp', label: 'NLP', desc: 'Text processing, embeddings, transformers' },
    { key: 'genai', label: 'GenAI Basics', desc: 'LLMs, RAG, Prompt Engineering' },
    { key: 'mlops', label: 'MLOps & Cloud', desc: 'Deployment, AWS, MLflow' }
];

// 4. CAREER OUTCOME (Merged: Motivation + End Goal)
export const CAREER_OUTCOMES: StepOption[] = [
    { id: 'job-search', name: 'Full-time Employment', desc: 'Land a job or switch companies', icon: <Briefcase className={`${I} text-blue-600`} /> },
    { id: 'career-transition', name: 'Career Transition', desc: 'Switch field to AI/Data Science', icon: <ArrowRightLeft className={`${I} text-orange-500`} /> },
    { id: 'freelance', name: 'Freelancing / Consulting', desc: 'Work independently on projects', icon: <Laptop className={`${I} text-indigo-500`} /> },
    { id: 'startup', name: 'Entrepreneurship', desc: 'Build your own AI product/startup', icon: <Rocket className={`${I} text-red-500`} /> },
    { id: 'upskill', name: 'Skill Enhancement', desc: 'Grow in current role (no immediate switch)', icon: <TrendingUp className={`${I} text-green-500`} /> },
    { id: 'academic', name: 'Academic / Research', desc: 'Master’s, PhD, or research focus', icon: <GraduationCap className={`${I} text-purple-500`} /> },
    { id: 'internal-move', name: 'Internal Role Transition', desc: 'Move to AI/Data team in current company', icon: <Building className={`${I} text-teal-500`} /> }
];

// 5. AVAILABILITY (Kept as is)
export const AVAILABILITY_OPTIONS: StepOption[] = [
    { id: '3-5', name: '3-5 hours/week', desc: 'Slower pace (Estimated 12+ months)', icon: <Moon className={`${I} text-gray-400`} /> },
    { id: '5-10', name: '5-10 hours/week', desc: 'Consistent (Estimated 8-12 months)', icon: <Hourglass className={`${I} text-blue-400`} /> },
    { id: '10-20', name: '10-20 hours/week', desc: 'Balanced (Estimated 6-8 months)', icon: <Footprints className={`${I} text-orange-500`} /> },
    { id: '20-30', name: '20-30 hours/week', desc: 'Fast (Estimated 4-6 months)', icon: <Timer className={`${I} text-red-500`} /> },
    { id: '30-40', name: '30-40 hours/week', desc: 'Aggressive (Estimated 3-5 months)', icon: <TrendingUp className={`${I} text-indigo-500`} /> },
    { id: 'full-time', name: '40+ hours/week', desc: 'Immersive (Estimated 3-4 months)', icon: <Rocket className={`${I} text-blue-600`} /> }
];

// 6. LEARNING PREFERENCE (Merged: Pace + Depth)
export const LEARNING_PREFERENCES: StepOption[] = [
    { id: 'practical', name: 'Practical-first', desc: 'Learn by building projects (Minimal theory first)', icon: <Wrench className={`${I} text-orange-500`} /> },
    { id: 'theory', name: 'Theory-first', desc: 'Deep concept mastery before coding', icon: <Book className={`${I} text-purple-500`} /> },
    { id: 'fast-track', name: 'Fast Track', desc: 'Speed over depth (Skip basics if possible)', icon: <FastForward className={`${I} text-amber-500`} /> },
    { id: 'comprehensive', name: 'Thorough & Comprehensive', desc: 'Balanced depth and breadth', icon: <Search className={`${I} text-blue-500`} /> }
];

// 7. APPLICATION (Kept as is)
export const REAL_WORLD_APPS: StepOption[] = [
    { id: 'own-project', name: 'Own Project Idea', desc: 'Work on your specific use case', icon: <Lightbulb className={`${I} text-yellow-500`} /> },
    { id: 'provided', name: 'Provided Projects', desc: 'Follow bootcamp projects', icon: <ClipboardList className={`${I} text-blue-500`} /> },
    { id: 'open-source', name: 'Open Source', desc: 'Contribute to real projects', icon: <Globe className={`${I} text-green-500`} /> },
    { id: 'job-prep', name: 'Job Preparation', desc: 'Portfolio, interview prep & job readiness', icon: <Mic className={`${I} text-rose-500`} /> }
];
