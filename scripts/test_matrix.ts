
const { generatePlan } = require('../lib/generatePlan');

// Mock Data to avoid imports
const freeSyllabus = require('../data/free_syllabus.json');
const syllabusV3 = require('../data/syllabus_v3.json');

const LEARNER_TYPES = ['free', 'bootcamp'];
const BACKGROUNDS = [
    { id: 'beginner', multiplier: 1.5 },
    { id: 'student', multiplier: 1.5 },
    { id: 'software-dev', multiplier: 0.8 },
    { id: 'data-analyst', multiplier: 1.0 },
    { id: 'tech-pro', multiplier: 1.0 },
    { id: 'non-tech', multiplier: 1.5 },
    { id: 'career-gap', multiplier: 1.5 },
    { id: 'manager', multiplier: 0.8 },
    { id: 'academic', multiplier: 1.0 }
];

const AVAILABILITY = [
    { id: '3-5', label: '12+ months' },
    { id: '5-10', label: '8-12 months' },
    { id: '10-20', label: '6-8 months' },
    { id: '20-30', label: '4-6 months' },
    { id: '30-40', label: '3-5 months' },
    { id: 'full-time', label: '3-4 months' }
];

console.log('Learner | Background | Avail | Label | Est. Months | Mismatch?');
console.log('----------------------------------------------------------------');

// We only test "Standard" goal/preference to isolate time variables
const baseInput = {
    goal: 'ml-engineer',
    careerOutcome: 'job-search',
    learningPreference: 'comprehensive', // This adds 1.1x multiplier too!
    realWorldApp: 'job-prep',
    experience: { python: false, sql: false, statistics: false, ml: false, dl: false, nlp: false, genai: false, mlops: false },
};

LEARNER_TYPES.forEach(lType => {
    BACKGROUNDS.forEach(bg => {
        AVAILABILITY.forEach(avail => {
            const syllabus = lType === 'free' ? freeSyllabus : syllabusV3;

            const input = {
                ...baseInput,
                learnerType: lType,
                background: bg.id,
                availability: avail.id,
                syllabusChapters: syllabus.chapters,
                syllabusSubjects: syllabus.subjects,
                learningPreference: 'practical' // logic: practical = 1.0 multiplier? checking code...
                // Actually code says: 
                // fast-track: 0.85
                // comprehensive/theory: 1.1
                // practical: (no change, so 1.0)
            };

            const result = generatePlan(input);
            const months = result.estimatedMonths;

            // Simple mismatch detection (very rough)
            let mismatch = '';
            if (avail.id === '10-20' && months > 9) mismatch = 'HIGH';
            if (avail.id === '5-10' && months > 14) mismatch = 'HIGH';

            console.log(`${lType.padEnd(8)} | ${bg.id.padEnd(12)} | ${avail.id.padEnd(5)} | ${avail.label.padEnd(12)} | ${months} | ${mismatch}`);
        });
    });
});
