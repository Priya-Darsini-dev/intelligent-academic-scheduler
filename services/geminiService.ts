import { GoogleGenAI, Type } from "@google/genai";
import { SchedulerInputData, TimetableGrid, Faculty, Subject, Day } from '../types';
import { generateLocalTimetable, findLocalReplacements } from './localScheduler';

if (!process.env.API_KEY) {
  console.warn("API_KEY environment variable not set. Using a placeholder. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "YOUR_API_KEY_HERE" });

// --- HIGH-SPEED LOCAL SCHEDULER (for Instant Demo) ---

export const generateTimetable = async (data: SchedulerInputData) => {
    console.log("Using high-speed local scheduler for generation.");
    // This provides an instant result for the demo.
    return Promise.resolve(generateLocalTimetable(data));
};

export const getFacultySuggestions = async (
    allData: SchedulerInputData,
    currentTimetableGrid: TimetableGrid,
    absentFaculty: Faculty,
    subjectToCover: Subject,
    day: Day,
    timeSlot: string
) => {
    console.log("Using high-speed local search for suggestions.");
    // This provides an instant result for the demo.
    const suggestions = findLocalReplacements(allData, currentTimetableGrid, absentFaculty, subjectToCover, day, timeSlot);
    return Promise.resolve(suggestions);
};


// --- ORIGINAL GEMINI API FUNCTIONS (Preserved for future use) ---

export const modifyTimetableWithChat = async (currentTimetable: TimetableGrid, allData: SchedulerInputData, command: string) => {
    if (!process.env.API_KEY) throw new Error("API key is not configured.");
    
    const timetableSchema = {
        type: Type.ARRAY,
        description: "An array of objects, where each object represents a day's schedule.",
        items: {
            type: Type.OBJECT,
            properties: {
                day: { type: Type.STRING },
                schedule: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            time: { type: Type.STRING },
                            details: {
                                type: Type.OBJECT,
                                properties: {
                                    subject: { type: Type.STRING },
                                    faculty: { type: Type.STRING },
                                    classroom: { type: Type.STRING },
                                    group: { type: Type.STRING },
                                }
                            }
                        }
                    }
                }
            }
        }
    };

    const prompt = `
    You are an intelligent timetable assistant. Your primary goal is to help the user create a perfect, conflict-free schedule by modifying the current timetable and providing actionable suggestions.

    **Current Timetable (in array format):**
    ${JSON.stringify(timetableGridToArray(currentTimetable), null, 2)}

    **Constraints & Available Data (for validation):**
    - Classrooms (with capacity and venue type): ${JSON.stringify(allData.classrooms, null, 2)}
    - Faculties (with expertise and max workload in credits): ${JSON.stringify(allData.faculties.map(f => ({ id: f.id, name: f.name, expertise: f.expertise, maxCredits: f.maxCredits })), null, 2)}
    - Subjects (Course Catalog with required expertise and venue): ${JSON.stringify(allData.subjects, null, 2)}
    - Student Groups (with student count and their assigned courses): ${JSON.stringify(allData.studentGroups.map(g => ({ id: g.id, name: g.name, strength: g.strength, subjects: g.subjectIds.map(sId => allData.subjects.find(s => s.id === sId)?.name) })), null, 2)}

    **User Command:** "${command}"

    ---
    **YOUR TASK - Follow these rules precisely:**

    **RULE 1: Handle Modification Requests**
    If the user asks you to change the timetable (e.g., "move class X", "swap faculty Y"):
    1.  **Attempt the change:** Try to apply the user's command.
    2.  **Check for conflicts:** After attempting the change, validate it against ALL constraints (no double-bookings for faculty/classrooms/groups, faculty expertise matches subject, classroom capacity is sufficient, venue type is correct, faculty max credits are not exceeded).
    3.  **If NO conflict:** Apply the change and return the updated timetable. The 'summary' should confirm the action (e.g., "Successfully moved Intro to Programming to Monday at 10:00 AM.").
    4.  **If there IS a conflict:**
        a. **Do NOT apply the change.** Return the ORIGINAL timetable.
        b. **Analyze the conflict:** In the 'summary', clearly explain the specific problem (e.g., "Cannot move the class because Dr. Sharma is already teaching at that time.").
        c. **Provide a specific, actionable solution:** Search the data for an alternative. For example:
            - "However, Prof. Verma, who also has 'Computer Science' expertise, is available. Would you like to assign the class to Prof. Verma instead?"
            - "However, Lecture Hall 102 is free at that time. Would you like to move the class there?"
            - If no direct swap is possible, state it: "No other qualified faculty or suitable classrooms are available at that specific time."

    **RULE 2: Handle Analysis & Audit Requests**
    If the user asks you to analyze the schedule (e.g., "analyze for conflicts", "find issues", "audit timetable", "perform a comprehensive audit"):
    1.  **Do NOT modify the timetable.** Return the ORIGINAL timetable.
    2.  **Perform a comprehensive audit:** Scrutinize the entire schedule. Identify ALL instances of the following conflicts:
        - **Faculty Double-Booking:** A faculty member assigned to two different classes at the same time.
        - **Classroom Conflicts:** A classroom being used for two different classes at the same time, or a class being in a venue with the wrong 'venueType' (e.g., a Lab course in a Lecture Hall).
        - **Student Group Double-Booking:** A student group scheduled for two different classes at the same time.
        - **Other Constraint Violations:** Check for expertise mismatches, insufficient classroom capacity, and overloaded faculty (credits exceeding maxCredits).
    3.  **Report findings in the summary:**
        - If there are no issues, the summary should be "Audit complete. The timetable is conflict-free."
        - If there are issues, list each one clearly in the summary. For each issue, provide a brief description and a specific, actionable resolution. Your suggestions should be creative and helpful. Examples:
            - "Conflict: Dr. Gupta is double-booked on Tuesday at 11:00 AM." -> "Suggestion: Swap in Prof. Verma, who has the right expertise and is available."
            - "Conflict: 'Data Structures Lab' is in a Lecture Hall." -> "Suggestion: Swap its classroom with 'Intro to AI' on Monday at 1:00 PM, which is in a Lab."
            - "Conflict: 'FYUP CS - Sem 1' is double-booked on Friday at 2:00 PM." -> "Suggestion: Shift their 'Digital Marketing' class to 4:00 PM, which is a free slot for both the group and the faculty."

    **Output Instructions:**
    - The output MUST be a single, valid JSON object.
    - The JSON object must have two keys: 'summary' (a string explaining your actions, findings, or suggestions) and 'timetable' (the timetable in the specified array format).
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        summary: { type: Type.STRING },
                        timetable: timetableSchema
                    }
                }
            }
        });

        const parsedResponse = JSON.parse(response.text.trim());
        const grid: TimetableGrid = {};
        if (Array.isArray(parsedResponse.timetable)) {
            for (const dayData of parsedResponse.timetable) {
                const dayName = dayData.day as Day;
                if (dayName && Array.isArray(dayData.schedule)) {
                    grid[dayName] = {};
                    for (const slotData of dayData.schedule) {
                        if (slotData.details?.subject === 'BREAK') {
                            grid[dayName]![slotData.time] = 'BREAK';
                        } else if (slotData.details && slotData.time) {
                            grid[dayName]![slotData.time] = { ...slotData.details };
                        }
                    }
                }
            }
        }

        return { grid: grid, summary: parsedResponse.summary };
    } catch (error) {
        console.error("Error modifying timetable:", error);
        throw new Error("Failed to modify timetable with AI chat.");
    }
};

const timetableGridToArray = (grid: TimetableGrid) => {
    return Object.entries(grid).map(([day, schedule]) => ({
        day,
        schedule: Object.entries(schedule || {}).map(([time, details]) => ({
            time,
            // FIX: Changed from `details === 'BREAK'` to `typeof details === 'string'`.
            // This ensures that any descriptive break name (e.g., "LUNCH") from the grid
            // is correctly converted to the generic format the AI expects.
            details: typeof details === 'string' ? { subject: 'BREAK' } : details
        }))
    }));
};


/*
// --- GEMINI API: GENERATE TIMETABLE (Original, commented out) ---
export const generateTimetableWithAI = async (data: SchedulerInputData) => {
    if (!process.env.API_KEY) throw new Error("API key is not configured.");
    const prompt = buildPrompt(data); // Assume buildPrompt exists
    try {
        const response = await ai.models.generateContent({
            // ... original generateContent config
        });
        // ... original parsing logic
    } catch (error) {
        console.error("Error generating timetable with AI:", error);
        throw new Error("Failed to generate timetable with AI.");
    }
};

// --- GEMINI API: GET SUGGESTIONS (Original, commented out) ---
export const getFacultySuggestionsWithAI = async (
    // ... original arguments
) => {
    if (!process.env.API_KEY) throw new Error("API key is not configured.");
    const prompt = `...`; // original prompt
    try {
        const response = await ai.models.generateContent({
            // ... original generateContent config
        });
        // ... original parsing logic
    } catch (error) {
        console.error("Error getting suggestions with AI:", error);
        throw new Error("Failed to get suggestions with AI.");
    }
};
*/