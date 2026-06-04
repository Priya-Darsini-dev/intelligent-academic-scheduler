export enum VenueType {
  Lecture = 'Lecture Hall',
  Lab = 'Lab',
  Field = 'Field/Grounds',
  Office = 'Internship Office',
  Other = 'Other',
}

export const ALL_VENUE_TYPES = Object.values(VenueType);

export interface Classroom {
  id: string;
  name: string;
  capacity: number;
  venueType: VenueType;
}

export interface Faculty {
  id: string;
  name:string;
  expertise: string; // e.g., 'Computer Science', 'Education'
  maxCredits: number;
  preferences: {
    days: Day[];
  };
}

export enum CourseType {
  Major = 'Major',
  Minor = 'Minor',
  Skill = 'Skill Enhancement',
  Ability = 'Ability Enhancement',
  Value = 'Value Added',
  Internship = 'Internship/Project',
  Practical = 'Practical/Lab'
}

export const ALL_COURSE_TYPES = Object.values(CourseType);


export interface Subject {
  id: string;
  name: string;
  credits: number;
  courseType: CourseType;
  requiredVenueType: VenueType;
  requiredExpertise: string; // e.g., 'Computer Science', 'Education'
}

export interface StudentGroup {
  id: string;
  name: string;
  strength: number;
  subjectIds: string[];
}

export enum Day {
  Mon = "Monday",
  Tue = "Tuesday",
  Wed = "Wednesday",
  Thu = "Thursday",
  Fri = "Friday",
  Sat = "Saturday"
}

export const ALL_DAYS: Day[] = [Day.Mon, Day.Tue, Day.Wed, Day.Thu, Day.Fri, Day.Sat];

export interface TimetableSlot {
  subject: string;
  faculty: string;
  classroom: string;
  group: string;
}

export type TimetableGrid = {
  [day in Day]?: {
    // FIX: Changed from 'BREAK' to 'string' to allow descriptive break names like 'LUNCH'.
    // This resolves a type error in localScheduler.ts and aligns the type with its usage in the UI.
    [timeSlot: string]: TimetableSlot | string;
  };
};

export interface SchedulingIssue {
  className: string;
  groupName: string;
  reason: string;
  suggestion: string;
}

export interface GeneratedTimetable {
  id: string;
  summary: string;
  utilization: number;
  unscheduledHours: number;
  grid: TimetableGrid;
  slotOrder: string[];
  schedulingIssues: SchedulingIssue[];
  title?: string;
}

export interface SchedulerInputData {
  classrooms: Classroom[];
  faculties: Faculty[];
  subjects: Subject[];
  studentGroups: StudentGroup[];
  periodsPerDay: number;
}