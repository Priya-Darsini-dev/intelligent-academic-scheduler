import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect } from 'react';
import { Classroom, Faculty, Subject, StudentGroup, GeneratedTimetable, SchedulerInputData, Day, CourseType, VenueType } from '../types';
import { useAuth } from './AuthContext';

interface TimetableContextType {
  schedulerData: SchedulerInputData;
  setSchedulerData: React.Dispatch<React.SetStateAction<SchedulerInputData>>;
  generatedTimetables: GeneratedTimetable[];
  setGeneratedTimetables: React.Dispatch<React.SetStateAction<GeneratedTimetable[]>>;
  updateTimetableGrid: (timetableId: string, newGrid: GeneratedTimetable['grid']) => void;
}

const TimetableContext = createContext<TimetableContextType | undefined>(undefined);

const DATA_STORAGE_KEY = 'smart_timetable_scheduler_data';
const TIMETABLES_STORAGE_KEY = 'smart_timetable_scheduler_timetables';

const initialData: SchedulerInputData = {
    classrooms: [
        { id: 'c1', name: 'Lecture Hall 101', capacity: 70, venueType: VenueType.Lecture },
        { id: 'c2', name: 'Lecture Hall 102', capacity: 70, venueType: VenueType.Lecture },
        { id: 'c3', name: 'Digital Lab A', capacity: 65, venueType: VenueType.Lab },
        { id: 'c4', name: 'Education Tech Lab', capacity: 65, venueType: VenueType.Lab },
        { id: 'c5', name: 'Seminar Hall C', capacity: 70, venueType: VenueType.Lecture },
        { id: 'c6', name: 'Field/Grounds', capacity: 100, venueType: VenueType.Field },
        { id: 'c7', name: 'Internship Office', capacity: 70, venueType: VenueType.Office },
        { id: 'c8', name: 'General Classroom 103', capacity: 55, venueType: VenueType.Lecture },
        { id: 'c9', name: 'Computer Lab B', capacity: 60, venueType: VenueType.Lab },
    ],
    faculties: [
        { id: 'f1', name: 'Dr. Sharma', expertise: 'Computer Science', maxCredits: 18, preferences: { days: [Day.Mon, Day.Tue, Day.Wed, Day.Thu, Day.Fri, Day.Sat] } },
        { id: 'f2', name: 'Prof. Verma', expertise: 'Computer Science', maxCredits: 18, preferences: { days: [Day.Mon, Day.Tue, Day.Wed, Day.Thu, Day.Fri, Day.Sat] } },
        { id: 'f3', name: 'Dr. Gupta', expertise: 'Education', maxCredits: 16, preferences: { days: [Day.Mon, Day.Tue, Day.Wed, Day.Thu, Day.Fri, Day.Sat] } },
        { id: 'f4', name: 'Ms. Singh', expertise: 'Education', maxCredits: 18, preferences: { days: [Day.Mon, Day.Tue, Day.Wed, Day.Thu, Day.Fri, Day.Sat] } },
        { id: 'f5', name: 'Mr. Kumar', expertise: 'Digital Skills', maxCredits: 12, preferences: { days: [Day.Mon, Day.Tue, Day.Wed, Day.Thu, Day.Fri, Day.Sat] } },
        { id: 'f6', name: 'Coordinator', expertise: 'Internship Coordination', maxCredits: 10, preferences: { days: [Day.Mon, Day.Tue, Day.Wed, Day.Thu, Day.Fri, Day.Sat] } },
        { id: 'f7', name: 'Dr. Roy', expertise: 'Pedagogy', maxCredits: 18, preferences: { days: [Day.Mon, Day.Tue, Day.Wed, Day.Thu, Day.Fri, Day.Sat] } },
        { id: 'f8', name: 'Prof. Joshi', expertise: 'Value Education', maxCredits: 14, preferences: { days: [Day.Mon, Day.Tue, Day.Wed, Day.Thu, Day.Fri, Day.Sat] } },
    ],
    subjects: [
        { id: 's1', name: 'Intro to Programming', credits: 4, courseType: CourseType.Major, requiredVenueType: VenueType.Lecture, requiredExpertise: 'Computer Science' },
        { id: 's2', name: 'Data Structures Lab', credits: 2, courseType: CourseType.Practical, requiredVenueType: VenueType.Lab, requiredExpertise: 'Computer Science' },
        { id: 's3', name: 'Environmental Science', credits: 2, courseType: CourseType.Ability, requiredVenueType: VenueType.Lecture, requiredExpertise: 'Value Education' },
        { id: 's4', name: 'Digital Marketing', credits: 3, courseType: CourseType.Skill, requiredVenueType: VenueType.Lecture, requiredExpertise: 'Digital Skills' },
        { id: 's5', name: 'Child Psychology', credits: 4, courseType: CourseType.Major, requiredVenueType: VenueType.Lecture, requiredExpertise: 'Education' },
        { id: 's6', name: 'Educational Technology', credits: 3, courseType: CourseType.Major, requiredVenueType: VenueType.Lecture, requiredExpertise: 'Education' },
        { id: 's7', name: 'Understanding India', credits: 2, courseType: CourseType.Value, requiredVenueType: VenueType.Lecture, requiredExpertise: 'Value Education' },
        { id: 's8', name: 'EdTech Lab', credits: 2, courseType: CourseType.Practical, requiredVenueType: VenueType.Lab, requiredExpertise: 'Education' },
        { id: 's9', name: 'Intro to AI', credits: 3, courseType: CourseType.Minor, requiredVenueType: VenueType.Lecture, requiredExpertise: 'Computer Science' },
        { id: 's10', name: 'Web Development', credits: 3, courseType: CourseType.Minor, requiredVenueType: VenueType.Lab, requiredExpertise: 'Computer Science' },
        { id: 's11', name: 'Teaching Practice', credits: 4, courseType: CourseType.Internship, requiredVenueType: VenueType.Office, requiredExpertise: 'Internship Coordination' },
        { id: 's12', name: 'Foundations of Education', credits: 4, courseType: CourseType.Major, requiredVenueType: VenueType.Lecture, requiredExpertise: 'Education' },
        { id: 's13', name: 'Curriculum Design', credits: 3, courseType: CourseType.Major, requiredVenueType: VenueType.Lecture, requiredExpertise: 'Education' },
        { id: 's14', name: 'Yoga and Wellness', credits: 2, courseType: CourseType.Value, requiredVenueType: VenueType.Field, requiredExpertise: 'Value Education' },
        { id: 's15', name: 'Pedagogy of Science', credits: 3, courseType: CourseType.Major, requiredVenueType: VenueType.Lecture, requiredExpertise: 'Pedagogy' },
        { id: 's16', name: 'Digital Citizenship', credits: 2, courseType: CourseType.Ability, requiredVenueType: VenueType.Lecture, requiredExpertise: 'Value Education' },
    ],
    studentGroups: [
        { id: 'b1', name: 'FYUP CS - Sem 1', strength: 65, subjectIds: ['s1', 's2', 's3', 's4', 's9', 's16'] },
        { id: 'b2', name: 'B.Ed - Sem 1', strength: 50, subjectIds: ['s5', 's6', 's7', 's8', 's11', 's14'] },
        { id: 'b3', name: 'ITEP - Sem 1', strength: 55, subjectIds: ['s12', 's13', 's15', 's7', 's16', 's10']},
    ],
    periodsPerDay: 7
};

// --- Helper functions to load from localStorage ---
const loadFromStorage = <T,>(key: string, defaultValue: T): T => {
    try {
        const storedValue = window.localStorage.getItem(key);
        if (!storedValue) return defaultValue;
        
        const parsed = JSON.parse(storedValue);

        // Simple migration for timetables to add `schedulingIssues` if missing
        if (key.includes(TIMETABLES_STORAGE_KEY) && Array.isArray(parsed)) {
            return parsed.map(tt => ({ ...tt, schedulingIssues: tt.schedulingIssues || [] })) as T;
        }

        return parsed;
    } catch (error) {
        console.error(`Error reading from localStorage key “${key}”:`, error);
        return defaultValue;
    }
};

export const TimetableProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { userEmail } = useAuth();
  
  // Track which email address these states actually belong to!
  const [loadedEmail, setLoadedEmail] = useState<string | null>(null);
  
  const [schedulerData, setSchedulerData] = useState<SchedulerInputData>(() => {
    const initialEmail = window.localStorage.getItem('smart_timetable_scheduler_user_email');
    if (initialEmail) {
      return loadFromStorage(`smart_timetable_scheduler_data_${initialEmail}`, initialData);
    }
    return initialData;
  });

  const [generatedTimetables, setGeneratedTimetables] = useState<GeneratedTimetable[]>(() => {
    const initialEmail = window.localStorage.getItem('smart_timetable_scheduler_user_email');
    if (initialEmail) {
      return loadFromStorage(`smart_timetable_scheduler_timetables_${initialEmail}`, []);
    }
    return [];
  });

  // When userEmail is established, synchronize correct states safely
  useEffect(() => {
    if (userEmail) {
      const userKey = `smart_timetable_scheduler_data_${userEmail}`;
      const timetablesKey = `smart_timetable_scheduler_timetables_${userEmail}`;
      
      const savedData = loadFromStorage(userKey, initialData);
      const savedTimetables = loadFromStorage(timetablesKey, []);
      
      setSchedulerData(savedData);
      setGeneratedTimetables(savedTimetables);
      setLoadedEmail(userEmail);
    } else {
      setSchedulerData(initialData);
      setGeneratedTimetables([]);
      setLoadedEmail(null);
    }
  }, [userEmail]);

  // --- Auto-save to localStorage on any data change ---
  useEffect(() => {
    if (userEmail && loadedEmail === userEmail) {
      const userKey = `smart_timetable_scheduler_data_${userEmail}`;
      try {
          window.localStorage.setItem(userKey, JSON.stringify(schedulerData));
      } catch (error) {
          console.error('Failed to save scheduler data to localStorage', error);
      }
    }
  }, [schedulerData, userEmail, loadedEmail]);

  useEffect(() => {
    if (userEmail && loadedEmail === userEmail) {
      const timetablesKey = `smart_timetable_scheduler_timetables_${userEmail}`;
      try {
          window.localStorage.setItem(timetablesKey, JSON.stringify(generatedTimetables));
      } catch (error) {
          console.error('Failed to save timetables to localStorage', error);
      }
    }
  }, [generatedTimetables, userEmail, loadedEmail]);


  const updateTimetableGrid = useCallback((timetableId: string, newGrid: GeneratedTimetable['grid']) => {
    setGeneratedTimetables(prev =>
      prev.map(tt => (tt.id === timetableId ? { ...tt, grid: newGrid } : tt))
    );
  }, []);

  return (
    <TimetableContext.Provider value={{ schedulerData, setSchedulerData, generatedTimetables, setGeneratedTimetables, updateTimetableGrid }}>
      {children}
    </TimetableContext.Provider>
  );
};

export const useTimetable = () => {
  const context = useContext(TimetableContext);
  if (context === undefined) {
    throw new Error('useTimetable must be used within a TimetableProvider');
  }
  return context;
};