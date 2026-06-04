import { SchedulerInputData, TimetableGrid, Faculty, Subject, Day, TimetableSlot, ALL_DAYS, StudentGroup, CourseType, SchedulingIssue, VenueType } from '../types';

// --- LOCAL REPLACEMENT FINDER ---
export const findLocalReplacements = (
    allData: SchedulerInputData,
    currentTimetableGrid: TimetableGrid,
    absentFaculty: Faculty,
    subjectToCover: Subject,
    day: Day,
    timeSlot: string
): string[] => {
    // Generate period slots based on context for accurate duration check
    const DUMMY_SLOTS = Array.from({ length: allData.periodsPerDay }, (_, i) => `Period ${i + 1}`);
    
    const qualifiedFaculties = allData.faculties.filter(f =>
        f.expertise === subjectToCover.requiredExpertise && f.id !== absentFaculty.id
    );

    const availableFaculties = qualifiedFaculties.filter(faculty => {
        const isBlock = subjectToCover.courseType === CourseType.Practical 
            || subjectToCover.courseType === CourseType.Internship
            || subjectToCover.requiredVenueType === VenueType.Field;
        const duration = isBlock ? 2 : 1;

        const startTimeIndex = DUMMY_SLOTS.findIndex(s => s === timeSlot);
        if (startTimeIndex === -1) return true; // Failsafe

        for (let i = 0; i < duration; i++) {
            const checkTimeIndex = startTimeIndex + i;
            if (checkTimeIndex >= DUMMY_SLOTS.length) return false;

            const timeToCheck = DUMMY_SLOTS[checkTimeIndex];
            const daySchedule = currentTimetableGrid[day] || {};
            for(const slot in daySchedule){
                if (slot === timeToCheck) {
                    const entry = daySchedule[slot];
                    if(typeof entry !== 'string' && entry.faculty === faculty.name){
                         return false; // Faculty is busy
                    }
                }
            }
        }
        return true;
    });

    return availableFaculties.map(f => f.name);
};


// --- Shuffle utility to randomize class order for better distribution ---
const shuffleArray = <T,>(array: T[]): T[] => {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
};


const analyzeSchedulingFailure = (
    classToSchedule: { subject: Subject; group: StudentGroup },
    data: SchedulerInputData,
    facultyWorkload: { [key: string]: number }
): SchedulingIssue => {
    const { subject, group } = classToSchedule;
    
    // Check faculty constraints
    const qualifiedFaculties = data.faculties.filter(f => f.expertise === subject.requiredExpertise);
    if (qualifiedFaculties.length === 0) {
        return {
            className: subject.name,
            groupName: group.name,
            reason: `No faculty has the required expertise: '${subject.requiredExpertise}'.`,
            suggestion: `In the 'Faculties' section, assign the expertise '${subject.requiredExpertise}' to a faculty member.`
        };
    }

    const overloadedFaculties = qualifiedFaculties.filter(f => (facultyWorkload[f.id] || 0) >= f.maxCredits);
    if (overloadedFaculties.length === qualifiedFaculties.length) {
         return {
            className: subject.name,
            groupName: group.name,
            reason: `All qualified faculty have reached their maximum credit load.`,
            suggestion: `Consider increasing the 'Max Credits' for a qualified faculty (e.g., ${qualifiedFaculties[0].name}) or assign this course to another faculty.`
        };
    }

    // Check classroom constraints
    const suitableClassrooms = data.classrooms.filter(c => c.venueType === subject.requiredVenueType && c.capacity >= group.strength);
    if (suitableClassrooms.length === 0) {
         return {
            className: subject.name,
            groupName: group.name,
            reason: `No suitable '${subject.requiredVenueType}' venue found with capacity for ${group.strength} students.`,
            suggestion: `Add a new '${subject.requiredVenueType}' with a capacity of at least ${group.strength} or adjust group sizes.`
        };
    }

    // If faculty and classrooms exist, the issue is likely a "perfect storm" of slot conflicts
    return {
        className: subject.name,
        groupName: group.name,
        reason: 'Could not find a conflict-free slot where a qualified faculty, a suitable classroom, and the student group were all available.',
        suggestion: `This is a complex conflict. Try increasing periods per day, relaxing faculty day preferences, or checking for timetable bottlenecks on specific days.`
    };
};

// --- LOCAL TIMETABLE GENERATOR ---
export const generateLocalTimetable = (data: SchedulerInputData) => {
    const { periodsPerDay } = data;
    const SPECIAL_ACTIVITIES = [CourseType.Internship, CourseType.Value, CourseType.Ability];
    
    // Helper to determine if a subject should be a multi-hour block,
    // especially for practicals, internships, and field activities as per NEP 2020.
    const isSubjectBlock = (s: Subject) => {
        // Treat Practical/Labs, Internships/Projects, and Field/Grounds activities as multi-hour blocks
        return s.courseType === CourseType.Practical ||
               s.courseType === CourseType.Internship ||
               s.requiredVenueType === VenueType.Field;
    };

    // --- DYNAMICALLY GENERATE TIME SLOTS WITH BREAKS ---
    const allDaySlots: { name: string; type: 'CLASS' | 'BREAK' }[] = [];
    let periodsPlaced = 0;
    while (periodsPlaced < periodsPerDay) {
        periodsPlaced++;
        allDaySlots.push({ name: `Period ${periodsPlaced}`, type: 'CLASS' });

        // Morning break after the 2nd period (if there are more than 5 periods)
        if (periodsPlaced === 2 && periodsPerDay > 5) {
            allDaySlots.push({ name: 'MORNING BREAK', type: 'BREAK' });
        }
        
        // Lunch break after the 4th period (if there are more than 4 periods)
        // This ensures it starts at 1:15 PM, assuming a 9AM start, 1hr periods, and a 15min morning break.
        if (periodsPlaced === 4 && periodsPerDay > 4) {
            allDaySlots.push({ name: 'LUNCH BREAK', type: 'BREAK' });
        }
    }
    
    const CLASS_TIME_SLOTS = allDaySlots.filter(s => s.type === 'CLASS').map(s => s.name);

    const grid: TimetableGrid = {};
    ALL_DAYS.forEach(day => grid[day] = {});

    // Resource usage trackers
    const facultyUsage: { [key: string]: boolean } = {};
    const classroomUsage: { [key:string]: boolean } = {};
    const groupUsage: { [key: string]: boolean } = {};
    const blockScheduledForGroup: { [key: string]: boolean } = {}; // [day-groupName] for blocks
    const specialActivityDayTracker: { [groupName: string]: Set<Day> } = {};
    const facultyWorkload: { [facultyId: string]: number } = {};
    data.faculties.forEach(f => facultyWorkload[f.id] = 0);
    data.studentGroups.forEach(b => specialActivityDayTracker[b.name] = new Set());


    // 1. Create a "to-do" list of all class sessions based on group assignments
    let classesToSchedule: { subject: Subject, group: StudentGroup }[] = [];
    data.studentGroups.forEach(group => {
        group.subjectIds.forEach(subjectId => {
            const subject = data.subjects.find(s => s.id === subjectId);
            if (subject) {
                const isBlock = isSubjectBlock(subject);
                const numSessions = isBlock ? Math.ceil(subject.credits / 2) : subject.credits;
                for (let i = 0; i < numSessions; i++) {
                    classesToSchedule.push({ subject, group });
                }
            }
        });
    });

    // 2. Prioritize blocks, special activities, then shuffle theory classes
    const blocksToSchedule = classesToSchedule.filter(c => isSubjectBlock(c.subject));
    const specialActivitiesToSchedule = classesToSchedule.filter(c => SPECIAL_ACTIVITIES.includes(c.subject.courseType) && !isSubjectBlock(c.subject));
    const theoryToSchedule = classesToSchedule.filter(c => !isSubjectBlock(c.subject) && !SPECIAL_ACTIVITIES.includes(c.subject.courseType));
    
    const finalScheduleOrder = [
        ...shuffleArray(blocksToSchedule), 
        ...shuffleArray(specialActivitiesToSchedule), 
        ...shuffleArray(theoryToSchedule)
    ];
    
    let unscheduledClasses = [...finalScheduleOrder];

    // 3. New Scheduling Loop: Group-centric to reduce gaps
    for (const classToSchedule of finalScheduleOrder) {
        const { subject, group } = classToSchedule;
        const isBlock = isSubjectBlock(subject);
        const duration = isBlock ? 2 : 1;
        const isSpecialActivity = SPECIAL_ACTIVITIES.includes(subject.courseType);

        let scheduled = false;

        // Iterate through days, prioritizing preferred days for faculty
        for (const day of shuffleArray([...ALL_DAYS])) {
            if (scheduled) break;

            // Check if this type of class is already scheduled today for this group
            if (isBlock && blockScheduledForGroup[`${day}-${group.name}`]) continue;
            if (isSpecialActivity && specialActivityDayTracker[group.name].has(day)) continue;

            // Try to find a contiguous block of slots
            for (let i = 0; i <= CLASS_TIME_SLOTS.length - duration; i++) {
                const startTime = CLASS_TIME_SLOTS[i];

                // Check group availability for the entire block
                let groupAvailable = true;
                for (let k = 0; k < duration; k++) {
                    if (groupUsage[`${day}-${CLASS_TIME_SLOTS[i+k]}-${group.name}`]) {
                        groupAvailable = false;
                        break;
                    }
                }
                if (!groupAvailable) continue;

                // Find available faculty for this block
                const faculty = data.faculties.find(f => {
                    if (f.expertise !== subject.requiredExpertise || !f.preferences.days.includes(day)) return false;
                    if ((facultyWorkload[f.id] || 0) + duration > f.maxCredits) return false;
                    for (let k = 0; k < duration; k++) {
                        if (facultyUsage[`${day}-${CLASS_TIME_SLOTS[i+k]}-${f.name}`]) return false;
                    }
                    return true;
                });
                
                if (!faculty) continue;

                // Find available classroom for this block
                const classroom = data.classrooms.find(c => {
                    if (c.venueType !== subject.requiredVenueType || c.capacity < group.strength) return false;
                    for (let k = 0; k < duration; k++) {
                        if (classroomUsage[`${day}-${CLASS_TIME_SLOTS[i+k]}-${c.name}`]) return false;
                    }
                    return true;
                });

                if (faculty && classroom) {
                    // All conditions met, schedule it!
                    for (let k = 0; k < duration; k++) {
                        const slotTime = CLASS_TIME_SLOTS[i+k];
                        grid[day]![slotTime] = { subject: subject.name, faculty: faculty.name, classroom: classroom.name, group: group.name };
                        facultyUsage[`${day}-${slotTime}-${faculty.name}`] = true;
                        classroomUsage[`${day}-${slotTime}-${classroom.name}`] = true;
                        groupUsage[`${day}-${slotTime}-${group.name}`] = true;
                    }
                    facultyWorkload[faculty.id] += duration;
                    if (isBlock) blockScheduledForGroup[`${day}-${group.name}`] = true;
                    if (isSpecialActivity) specialActivityDayTracker[group.name].add(day);

                    const indexToRemove = unscheduledClasses.findIndex(c => c === classToSchedule);
                    if (indexToRemove > -1) unscheduledClasses.splice(indexToRemove, 1);
                    
                    scheduled = true;
                    break; 
                }
            }
        }
    }


    // 5. Add Breaks to the grid
    allDaySlots.forEach(slot => {
        if (slot.type === 'BREAK') {
            ALL_DAYS.forEach(day => {
                if (grid[day]) {
                    grid[day]![slot.name] = slot.name;
                }
            });
        }
    });
    
    // 6. Analyze failures and generate suggestions
    const schedulingIssues = unscheduledClasses.map(c => analyzeSchedulingFailure(c, data, facultyWorkload));


    const unscheduledCredits = unscheduledClasses.reduce((sum, item) => sum + (isSubjectBlock(item.subject) ? 2 : 1), 0);
    const totalCredits = classesToSchedule.reduce((sum, item) => sum + (isSubjectBlock(item.subject) ? 2 : 1), 0);
    const scheduledCredits = totalCredits - unscheduledCredits;
    const utilization = totalCredits > 0 ? (scheduledCredits / totalCredits) * 100 : 100;

    return {
        id: `timetable_local_${Date.now()}`,
        summary: `Generated a compact, student-focused schedule with ${periodsPerDay} periods per day.`,
        utilization,
        unscheduledHours: unscheduledCredits,
        grid,
        slotOrder: allDaySlots.map(s => s.name),
        schedulingIssues,
    };
};