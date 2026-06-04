import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import DataInputCard from '../components/DataInputCard';
import { useTimetable } from '../context/TimetableContext';
import { ALL_DAYS, Day, CourseType, ALL_COURSE_TYPES, StudentGroup, VenueType, ALL_VENUE_TYPES, Faculty, Subject } from '../types';
import { generateTimetable } from '../services/geminiService';
import { 
  Building2, 
  BookOpen, 
  GraduationCap, 
  Users, 
  Trash2, 
  Plus, 
  Sparkles, 
  Clock, 
  Layers, 
  HelpCircle, 
  ChevronRight,
  Info 
} from 'lucide-react';

const SchedulerPage: React.FC = () => {
    const { schedulerData, setSchedulerData, generatedTimetables, setGeneratedTimetables } = useTimetable();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const generateId = (prefix: string) => `${prefix}_${new Date().getTime()}_${Math.random()}`;

    // --- GENERIC HANDLERS FOR UPDATING STATE ---
    const handleItemChange = <T extends { id: string }>(
        items: T[],
        itemId: string,
        field: keyof T,
        value: T[keyof T]
    ): T[] => {
        return items.map(item => (item.id === itemId ? { ...item, [field]: value } : item));
    };
    
    const handleFacultyPrefChange = (facultyId: string, day: Day, checked: boolean) => {
        setSchedulerData(prev => {
            const newFaculties = prev.faculties.map(f => {
                if (f.id === facultyId) {
                    const currentDays = f.preferences.days;
                    const newDays = checked ? [...currentDays, day] : currentDays.filter(d => d !== day);
                    return { ...f, preferences: { ...f.preferences, days: newDays } };
                }
                return f;
            });
            return { ...prev, faculties: newFaculties };
        });
    };

    const handleAddItem = <T extends object>(itemType: keyof typeof schedulerData, newItem: T) => {
        setSchedulerData(prev => ({
            ...prev,
            [itemType]: [...(prev[itemType as keyof typeof prev] as unknown as T[]), newItem]
        }));
    };

    const handleDeleteItem = (itemType: keyof typeof schedulerData, itemId: string) => {
        setSchedulerData(prev => ({
            ...prev,
            [itemType]: (prev[itemType as keyof typeof prev] as unknown as {id: string}[]).filter(item => item.id !== itemId)
        }));
    };

    const handleGenerate = async () => {
        setIsLoading(true);
        setError(null);
        try {
            await new Promise(resolve => setTimeout(resolve, 800)); 
            const result = await generateTimetable(schedulerData);
            setGeneratedTimetables(prev => [...prev, result]);
            navigate('/timetable');
        } catch (err: any) {
            setError(err.message || "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-slate-50 min-h-screen text-slate-800 font-sans pb-16">
            <Header />
            
            {/* Minimal Title Section */}
            <main className="container mx-auto px-6 mt-8 space-y-6 animate-fade-in">

                {/* Main 4-Column Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-4 lg:grid-cols-2 gap-6">
                    
                    {/* Classrooms */}
                    <DataInputCard 
                        title="Classrooms & Venues" 
                        icon={<Building2 className="h-4 w-4" />}
                        accentColor="teal"
                    >
                        <div className="space-y-4">
                            <p className="text-[11px] text-teal-700 font-medium mb-1 leading-normal bg-teal-50/50 p-2 rounded-lg border border-teal-100/40">
                              🏫 List of available campus rooms, capacities, and venues.
                            </p>
                            {schedulerData.classrooms.map(c => (
                                <div key={c.id} className="p-3.5 bg-teal-50/20 hover:bg-teal-50/45 border border-teal-100/70 hover:border-teal-200 rounded-xl space-y-2.5 transition-all relative group/item border-l-4 border-l-teal-500 shadow-[0_2px_8px_-1px_rgba(13,148,136,0.03)] hover:shadow-md">
                                    <button 
                                        onClick={() => handleDeleteItem('classrooms', c.id)} 
                                        className="absolute top-2 right-2 text-teal-400 hover:text-red-500 p-1 rounded-lg hover:bg-teal-100/50 transition-colors"
                                        title="Delete classroom"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                    
                                    <div className="space-y-1 pr-6">
                                        <label className="text-[10px] font-extrabold text-teal-800 uppercase tracking-wider font-mono">Location/Hall Name</label>
                                        <input 
                                            type="text" 
                                            value={c.name} 
                                            onChange={e => setSchedulerData(p => ({...p, classrooms: handleItemChange(p.classrooms, c.id, 'name', e.target.value)}))} 
                                            className="w-full text-xs font-semibold p-2 border border-teal-100 rounded-lg outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 bg-white transition-all text-slate-900" 
                                            placeholder="e.g. Room 101"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-extrabold text-teal-800 uppercase tracking-wider font-mono">Student Seating Capacity</label>
                                            <input 
                                                type="number" 
                                                value={c.capacity} 
                                                onChange={e => setSchedulerData(p => ({...p, classrooms: handleItemChange(p.classrooms, c.id, 'capacity', parseInt(e.target.value, 10) || 0)}))} 
                                                className="w-full text-xs p-2 border border-teal-100 rounded-lg outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 bg-white transition-all text-slate-900" 
                                                placeholder="70"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-extrabold text-teal-800 uppercase tracking-wider font-mono">Venue Type</label>
                                            <select 
                                                value={c.venueType} 
                                                onChange={e => setSchedulerData(p => ({...p, classrooms: handleItemChange(p.classrooms, c.id, 'venueType', e.target.value as VenueType)}))} 
                                                className="w-full text-xs p-2 border border-teal-100 rounded-lg outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 bg-white transition-all text-slate-900 font-medium cursor-pointer"
                                            >
                                                {ALL_VENUE_TYPES.map(vt => <option key={vt} value={vt}>{vt}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button 
                            onClick={() => handleAddItem('classrooms', {id: generateId('c'), name: 'New Classroom', capacity: 45, venueType: VenueType.Lecture})} 
                            className="w-full mt-4 flex items-center justify-center gap-1.5 py-2.5 px-4 bg-teal-50/50 hover:bg-teal-100 border border-teal-200/60 hover:border-teal-300 text-teal-700 font-extrabold text-xs rounded-xl transition-all shadow-[0_2px_6px_rgba(13,148,136,0.04)]"
                        >
                            <Plus className="h-4 w-4" /> Add Classroom
                        </button>
                    </DataInputCard>

                    {/* Course Catalog */}
                    <DataInputCard 
                        title="Course Catalog" 
                        icon={<BookOpen className="h-4 w-4" />}
                        accentColor="sky"
                    >
                        <div className="space-y-4">
                            <p className="text-[11px] text-sky-700 font-medium mb-1 leading-normal bg-sky-50/50 p-2 rounded-lg border border-sky-100/40">
                              📚 List of active courses, credit weights, and required venue labs.
                            </p>
                            {schedulerData.subjects.map(s => (
                                <div key={s.id} className="p-3.5 bg-sky-50/20 hover:bg-sky-50/45 border border-sky-100/70 hover:border-sky-200 rounded-xl space-y-2.5 transition-all relative group/item border-l-4 border-l-sky-500 shadow-[0_2px_8px_-1px_rgba(14,165,233,0.03)] hover:shadow-md">
                                    <button 
                                        onClick={() => handleDeleteItem('subjects', s.id)} 
                                        className="absolute top-2 right-2 text-sky-400 hover:text-red-500 p-1 rounded-lg hover:bg-sky-100/50 transition-colors"
                                        title="Delete subject"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>

                                    <div className="space-y-1 pr-6">
                                        <label className="text-[10px] font-extrabold text-sky-800 uppercase tracking-wider font-mono">Course / Subject Name</label>
                                        <input 
                                            type="text" 
                                            value={s.name} 
                                            onChange={e => setSchedulerData(p => ({...p, subjects: handleItemChange(p.subjects, s.id, 'name', e.target.value)}))} 
                                            className="w-full text-xs font-semibold p-2 border border-sky-100 rounded-lg outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 bg-white transition-all text-slate-900"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-extrabold text-sky-800 uppercase tracking-wider font-mono">Subject Format</label>
                                            <select 
                                                value={s.courseType} 
                                                onChange={e => setSchedulerData(p => ({...p, subjects: handleItemChange(p.subjects, s.id, 'courseType', e.target.value as CourseType)}))} 
                                                className="w-full text-xs p-2 border border-sky-100 rounded-lg bg-white outline-none focus:border-sky-500 text-slate-900 font-medium cursor-pointer"
                                            >
                                                {ALL_COURSE_TYPES.map(ct => {
                                                    let displayLabel = ct as string;
                                                    if (ct === CourseType.Major) displayLabel = 'Theory Lecture';
                                                    else if (ct === CourseType.Minor) displayLabel = 'Elective Class';
                                                    else if (ct === CourseType.Skill) displayLabel = 'Practical Skill';
                                                    else if (ct === CourseType.Ability) displayLabel = 'Capability Activity';
                                                    else if (ct === CourseType.Value) displayLabel = 'Seminar Workshop';
                                                    else if (ct === CourseType.Internship) displayLabel = 'Project Work';
                                                    else if (ct === CourseType.Practical) displayLabel = 'Laboratory Session';
                                                    return <option key={ct} value={ct}>{displayLabel}</option>;
                                                })}
                                            </select>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-extrabold text-sky-800 uppercase tracking-wider font-mono">Req. Venue</label>
                                            <select 
                                                value={s.requiredVenueType || VenueType.Lecture} 
                                                onChange={e => setSchedulerData(p => ({...p, subjects: handleItemChange(p.subjects, s.id, 'requiredVenueType', e.target.value as VenueType)}))} 
                                                className="w-full text-xs p-2 border border-sky-100 rounded-lg bg-white outline-none focus:border-sky-500 text-slate-900 font-medium cursor-pointer"
                                            >
                                                {ALL_VENUE_TYPES.map(vt => <option key={vt} value={vt}>{vt}</option>)}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-extrabold text-sky-800 uppercase tracking-wider font-mono">Weekly Hours</label>
                                            <input 
                                                type="number" 
                                                value={s.credits} 
                                                onChange={e => setSchedulerData(p => ({...p, subjects: handleItemChange(p.subjects, s.id, 'credits', parseInt(e.target.value, 10) || 1)}))} 
                                                className="w-full text-xs p-2 border border-sky-100 rounded-lg bg-white outline-none focus:border-sky-500 text-slate-900" 
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-extrabold text-sky-800 uppercase tracking-wider font-mono">Req. Expertise</label>
                                            <input 
                                                type="text" 
                                                value={(s as Subject).requiredExpertise || ''} 
                                                onChange={e => setSchedulerData(p => ({...p, subjects: handleItemChange(p.subjects, s.id, 'requiredExpertise', e.target.value)}))} 
                                                placeholder="e.g. CS" 
                                                className="w-full text-xs p-2 border border-sky-100 rounded-lg bg-white outline-none focus:border-sky-500 text-slate-900" 
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button 
                            onClick={() => handleAddItem('subjects', {id: generateId('s'), name: 'New Subject Course', credits: 3, courseType: CourseType.Major, requiredVenueType: VenueType.Lecture, requiredExpertise: 'General'})} 
                            className="w-full mt-4 flex items-center justify-center gap-1.5 py-2.5 px-4 bg-sky-50/55 hover:bg-sky-100 border border-sky-200/60 hover:border-sky-300 text-sky-700 font-extrabold text-xs rounded-xl transition-all shadow-[0_2px_6px_rgba(2,132,199,0.04)]"
                        >
                            <Plus className="h-4 w-4" /> Add Subject
                        </button>
                    </DataInputCard>

                    {/* Faculties */}
                    <DataInputCard 
                        title="Faculties & Lecturers" 
                        icon={<GraduationCap className="h-4 w-4" />}
                        accentColor="violet"
                    >
                        <div className="space-y-4">
                            <p className="text-[11px] text-violet-700 font-medium mb-1 leading-normal bg-violet-50/50 p-2 rounded-lg border border-violet-100/40">
                              🎓 Workload caps, disciplines, and preferred weekdays for lecturers.
                            </p>
                            {schedulerData.faculties.map(f => (
                                <div key={f.id} className="p-3.5 bg-violet-50/15 hover:bg-violet-50/35 border border-violet-100/70 hover:border-violet-200 rounded-xl space-y-2.5 transition-all relative group/item border-l-4 border-l-violet-500 shadow-[0_2px_8px_-1px_rgba(139,92,246,0.03)] hover:shadow-md">
                                    <button 
                                        onClick={() => handleDeleteItem('faculties', f.id)} 
                                        className="absolute top-2 right-2 text-violet-400 hover:text-red-500 p-1 rounded-lg hover:bg-violet-100/50 transition-colors"
                                        title="Delete faculty"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>

                                    <div className="space-y-1 pr-6">
                                        <label className="text-[10px] font-extrabold text-violet-800 uppercase tracking-wider font-mono">Lecturer / Faculty Name</label>
                                        <input 
                                            type="text" 
                                            value={f.name} 
                                            onChange={e => setSchedulerData(p => ({...p, faculties: handleItemChange(p.faculties, f.id, 'name', e.target.value)}))} 
                                            className="w-full text-xs font-semibold p-2 border border-violet-100 rounded-lg outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 bg-white transition-all text-slate-900"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-extrabold text-violet-800 uppercase tracking-wider font-mono">Expertise Field</label>
                                            <input 
                                                type="text" 
                                                value={(f as Faculty).expertise || ''} 
                                                onChange={e => setSchedulerData(p => ({...p, faculties: handleItemChange(p.faculties, f.id, 'expertise', e.target.value)}))} 
                                                placeholder="e.g. CS" 
                                                className="w-full text-xs p-2 border border-violet-100 rounded-lg bg-white outline-none focus:border-violet-500 text-slate-900" 
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-extrabold text-violet-800 uppercase tracking-wider font-mono">Max Weekly Hours</label>
                                            <input 
                                                type="number" 
                                                value={f.maxCredits} 
                                                onChange={e => setSchedulerData(p => ({...p, faculties: handleItemChange(p.faculties, f.id, 'maxCredits', parseInt(e.target.value, 10) || 0)}))} 
                                                className="w-full text-xs p-2 border border-violet-100 rounded-lg bg-white outline-none focus:border-violet-500 text-slate-900" 
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-[10px] font-extrabold text-violet-800 uppercase tracking-wider font-mono block">Permitted Weekdays</label>
                                        <div className="flex flex-wrap gap-1 mt-1">
                                            {ALL_DAYS.map(day => {
                                                const isChecked = f.preferences.days.includes(day);
                                                return (
                                                    <label 
                                                        key={day} 
                                                        className={`inline-flex items-center justify-center p-1 px-1.5 rounded-lg border text-[10px] font-bold cursor-pointer select-none transition-all ${
                                                            isChecked 
                                                              ? 'bg-violet-600 text-white border-violet-600 shadow-sm shadow-violet-500/5' 
                                                              : 'bg-white border-violet-100 text-violet-600 hover:bg-violet-50/50'
                                                        }`}
                                                    >
                                                        <input 
                                                            type="checkbox" 
                                                            checked={isChecked} 
                                                            onChange={e => handleFacultyPrefChange(f.id, day, e.target.checked)} 
                                                            className="hidden"
                                                        /> 
                                                        {day.substring(0,3)}
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button 
                            onClick={() => handleAddItem('faculties', {id: generateId('f'), name: 'New Faculty', expertise: 'General', maxCredits: 16, preferences: {days: ALL_DAYS}})} 
                            className="w-full mt-4 flex items-center justify-center gap-1.5 py-2.5 px-4 bg-violet-50/55 hover:bg-violet-100 border border-violet-200/60 hover:border-violet-300 text-violet-700 font-extrabold text-xs rounded-xl transition-all shadow-[0_2px_6px_rgba(109,40,217,0.04)]"
                        >
                            <Plus className="h-4 w-4" /> Add Lecturer
                        </button>
                    </DataInputCard>

                    {/* Student Groups */}
                    <DataInputCard 
                        title="Programs & Cohorts" 
                        icon={<Users className="h-4 w-4" />}
                        accentColor="amber"
                    >
                        <div className="space-y-4">
                            <p className="text-[11px] text-amber-800 font-medium mb-1 leading-normal bg-amber-50/50 p-2 rounded-lg border border-amber-100/40">
                              👥 Student cohorts, enrollment size, and assigned syllabus.
                            </p>
                            {schedulerData.studentGroups.map(b => (
                                <div key={b.id} className="p-3.5 bg-amber-50/15 hover:bg-amber-50/35 border border-amber-100 /70 hover:border-amber-200 rounded-xl space-y-2.5 transition-all relative group/item border-l-4 border-l-amber-500 shadow-[0_2px_8px_-1px_rgba(245,158,11,0.03)] hover:shadow-md">
                                    <button 
                                        onClick={() => handleDeleteItem('studentGroups', b.id)} 
                                        className="absolute top-2 right-2 text-amber-400 hover:text-red-500 p-1 rounded-lg hover:bg-amber-100/50 transition-colors"
                                        title="Delete student group"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>

                                    <div className="grid grid-cols-[1fr_80px] gap-2">
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider font-mono">Cohort Name</label>
                                            <input 
                                                type="text" 
                                                value={b.name} 
                                                onChange={e => setSchedulerData(p => ({...p, studentGroups: handleItemChange(p.studentGroups, b.id, 'name', e.target.value)}))} 
                                                className="w-full text-xs font-semibold p-2 border border-amber-100 rounded-lg bg-white outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 text-slate-900"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider font-mono">Group Size</label>
                                            <input 
                                                type="number" 
                                                value={b.strength} 
                                                onChange={e => setSchedulerData(p => ({...p, studentGroups: handleItemChange(p.studentGroups, b.id, 'strength', parseInt(e.target.value, 10) || 30)}))} 
                                                className="w-full text-xs p-2 border border-amber-100 rounded-lg bg-white outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 text-slate-900"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider font-mono block">Assigned Weekly Syllabus Hours</label>
                                        <select 
                                            multiple 
                                            value={b.subjectIds} 
                                            onChange={e => {
                                                const selectedIds = [...e.target.selectedOptions].map(option => option.value);
                                                setSchedulerData(p => ({ ...p, studentGroups: handleItemChange(p.studentGroups, b.id, 'subjectIds', selectedIds) }));
                                            }} 
                                            className="w-full mt-1 border border-amber-100 rounded-lg p-1.5 h-32 bg-white text-xs outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 select-none text-slate-700"
                                        >
                                            {schedulerData.subjects.map(s => (
                                                <option key={s.id} value={s.id} className="p-1 rounded-md mb-0.5 hover:bg-slate-100 checked:bg-amber-100 checked:text-amber-900 font-semibold cursor-pointer">
                                                  {s.name} ({s.credits} hrs)
                                                </option>
                                            ))}
                                        </select>
                                        <span className="text-[9px] font-mono text-amber-600 block mt-1">Press Ctrl / Cmd to select multiple subjects.</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button 
                            onClick={() => handleAddItem('studentGroups', {id: generateId('b'), name: 'New Set - Year 1', strength: 40, subjectIds: []})} 
                            className="w-full mt-4 flex items-center justify-center gap-1.5 py-2.5 px-4 bg-amber-50/55 hover:bg-amber-105 border border-amber-200/60 hover:border-amber-300 text-amber-750 font-extrabold text-xs rounded-xl transition-all shadow-[0_2px_6px_rgba(217,119,6,0.04)]"
                        >
                            <Plus className="h-4 w-4" /> Add Group Section
                        </button>
                    </DataInputCard>
                </div>

                {/* Day Matrix Slot setting */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-premium flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex gap-4">
                        <div className="bg-teal-50 hover:bg-teal-100 h-12 w-12 rounded-xl border border-teal-100 flex items-center justify-center text-primary shrink-0 transition-colors">
                            <Clock className="h-6 w-6" />
                        </div>
                        <div className="space-y-1">
                            <h4 className="font-extrabold text-slate-900 tracking-tight text-sm">Periods Allocated Per Day</h4>
                            <p className="text-xs text-slate-500 leading-normal max-w-xl">
                              Define the total lecture periods to allocate for each standard day.
                            </p>
                        </div>
                    </div>
                    
                    <div className="flex items-center space-x-3 bg-slate-50 border border-slate-200/80 p-2 rounded-xl w-fit">
                        <label className="font-bold text-xs text-slate-600 pl-2">Matrix Periods:</label>
                        <input 
                            type="number" 
                            min="1"
                            max="12"
                            value={schedulerData.periodsPerDay}
                            onChange={(e) => setSchedulerData(d => ({...d, periodsPerDay: Math.min(12, Math.max(1, parseInt(e.target.value, 10))) || 6}))}
                            className="w-20 p-2 font-mono font-bold text-center border border-slate-200 rounded-lg outline-none focus:border-primary text-slate-900 bg-white"
                        />
                    </div>
                </div>
                
                {/* Dashboard Generation Control Actions */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-premium flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                        <h4 className="font-extrabold text-slate-900 tracking-tight text-sm">Review & Compile Schedules</h4>
                        <p className="text-xs text-slate-500">Run the automated allocator to process inputs and compile your timetable matrices.</p>
                    </div>

                    <div className="flex space-x-3.5 w-full sm:w-auto shrink-0">
                        {generatedTimetables.length > 0 && (
                            <button 
                                onClick={() => navigate('/timetable')}
                                className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold py-3 px-6 rounded-xl text-xs transition duration-200 shadow-sm"
                            >
                                <Layers className="h-4 w-4" /> View Current Timetables
                            </button>
                        )}
                        <button 
                            onClick={handleGenerate} 
                            disabled={isLoading}
                            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-primary hover:bg-teal-700 text-white font-bold py-3 px-8 rounded-xl text-xs shadow-premium hover:shadow-hover-premium transition-all duration-300 disabled:bg-slate-300 transform hover:-translate-y-0.5 active:translate-y-0"
                        >
                            {isLoading ? (
                                <>
                                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                  <span className="animate-pulse">Optimizing Grid Matrix...</span>
                                </>
                            ) : (
                                <>
                                  <Sparkles className="h-4 w-4" /> Generate Conflict-Free Timetable
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3">
                        <span className="text-lg">⚠️</span>
                        <div>
                            <h5 className="font-bold text-red-900 text-sm">Failed to generate Grid Matrix</h5>
                            <p className="text-xs text-red-700 mt-1">{error}</p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default SchedulerPage;
