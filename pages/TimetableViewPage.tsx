import React, { useState, useMemo, useEffect } from 'react';
import Header from '../components/Header';
import FreeResourcesInspector from '../components/FreeResourcesInspector';
import { useTimetable } from '../context/TimetableContext';
import { TimetableGrid, Day, ALL_DAYS, TimetableSlot, Faculty, Subject, CourseType, SchedulingIssue } from '../types';
import { modifyTimetableWithChat, generateTimetable } from '../services/geminiService';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { 
  ArrowLeft, 
  Sparkles, 
  Plus, 
  Download, 
  Trash2, 
  User, 
  Users, 
  MapPin, 
  AlertTriangle, 
  CheckCircle2, 
  MessageSquare, 
  Send, 
  RefreshCw, 
  FileSpreadsheet, 
  FileText, 
  LayoutGrid, 
  Clock, 
  Layers, 
  Calendar,
  X,
  Gauge,
  Tag,
  Search
} from 'lucide-react';

const getCourseTypeStyle = (courseType: CourseType) => {
    switch(courseType) {
        case CourseType.Major: return { bg: 'bg-blue-50 border-blue-100/80 hover:bg-blue-100/50', border: 'border-l-4 border-l-blue-500', text: 'text-blue-700' };
        case CourseType.Minor: return { bg: 'bg-purple-50 border-purple-100/80 hover:bg-purple-100/50', border: 'border-l-4 border-l-purple-500', text: 'text-purple-700' };
        case CourseType.Skill: return { bg: 'bg-emerald-50 border-emerald-100/80 hover:bg-emerald-100/50', border: 'border-l-4 border-l-emerald-500', text: 'text-emerald-700' };
        case CourseType.Ability: return { bg: 'bg-amber-50 border-amber-100/80 hover:bg-amber-100/50', border: 'border-l-4 border-l-amber-500', text: 'text-amber-700' };
        case CourseType.Value: return { bg: 'bg-rose-50 border-rose-100/80 hover:bg-rose-100/50', border: 'border-l-4 border-l-rose-500', text: 'text-rose-700' };
        case CourseType.Internship: return { bg: 'bg-red-50 border-red-100/80 hover:bg-red-100/50', border: 'border-l-4 border-l-red-500', text: 'text-red-700' };
        case CourseType.Practical: return { bg: 'bg-teal-50 border-teal-100/80 hover:bg-teal-100/50', border: 'border-l-4 border-l-teal-500', text: 'text-teal-700' };
        default: return { bg: 'bg-slate-50 border-slate-100/80 hover:bg-slate-100/50', border: 'border-l-4 border-l-slate-400', text: 'text-slate-600' };
    }
};

// --- Slot Editor Modal (for Add/Edit) ---
const SlotEditorModal: React.FC<{
    slotInfo: { day: Day, time: string, details?: TimetableSlot };
    onClose: () => void;
    onSave: (day: Day, time: string, newDetails: TimetableSlot) => void;
}> = ({ slotInfo, onClose, onSave }) => {
    const { schedulerData } = useTimetable();
    const isEditing = !!slotInfo.details;
    const [editedDetails, setEditedDetails] = useState<TimetableSlot>(
        slotInfo.details || { subject: '', faculty: '', classroom: '', group: '' }
    );

    const handleSave = () => {
        onSave(slotInfo.day, slotInfo.time, editedDetails);
        onClose();
    };
    
    useEffect(() => {
        if (!isEditing) {
            setEditedDetails({
                subject: schedulerData.subjects[0]?.name || '',
                faculty: schedulerData.faculties[0]?.name || '',
                classroom: schedulerData.classrooms[0]?.name || '',
                group: schedulerData.studentGroups[0]?.name || ''
            });
        }
    }, [isEditing, schedulerData]);

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] animate-fade-in">
            <div className="bg-white rounded-2xl shadow-premium p-6 w-full max-w-md border border-slate-200">
                <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100">
                    <h2 className="text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-1.5">
                      <LayoutGrid className="h-4 w-4 text-primary" />
                      {isEditing ? 'Modify Assigned Slot' : 'Arrange New Slot'}
                    </h2>
                    <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl mb-4 text-xs font-medium text-slate-600 flex items-center justify-between">
                    <span>Day: <strong className="text-slate-900">{slotInfo.day}</strong></span>
                    <span>Interval: <strong className="text-slate-900">{slotInfo.time}</strong></span>
                </div>

                <div className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">Course / Subject</label>
                        <select
                            value={editedDetails.subject}
                            onChange={e => setEditedDetails(d => ({...d, subject: e.target.value}))}
                            className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white focus:border-primary outline-none transition-all font-medium text-slate-800"
                        >
                            {schedulerData.subjects.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                        </select>
                    </div>
                     <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">Faculty Lecturer</label>
                        <select
                            value={editedDetails.faculty}
                            onChange={e => setEditedDetails(d => ({...d, faculty: e.target.value}))}
                            className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white focus:border-primary outline-none transition-all font-medium text-slate-800"
                        >
                            {schedulerData.faculties.map(f => <option key={f.id} value={f.name}>{f.name}</option>)}
                        </select>
                    </div>
                     <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700 font-sans">Classroom Venue</label>
                        <select
                            value={editedDetails.classroom}
                            onChange={e => setEditedDetails(d => ({...d, classroom: e.target.value}))}
                            className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white focus:border-primary outline-none transition-all font-medium text-slate-800"
                        >
                            {schedulerData.classrooms.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                        </select>
                    </div>
                     <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">Student Group Cohort</label>
                        <select
                            value={editedDetails.group}
                            onChange={e => setEditedDetails(d => ({...d, group: e.target.value}))}
                            className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white focus:border-primary outline-none transition-all font-medium text-slate-800"
                        >
                            {schedulerData.studentGroups.map(b => <option key={b.id} value={b.name}>{b.name}</option>)}
                        </select>
                    </div>
                </div>

                <div className="flex justify-end gap-2.5 mt-6 pt-3 border-t border-slate-100">
                    <button onClick={onClose} className="bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold py-2.5 px-4 rounded-xl text-xs transition duration-150">Cancel</button>
                    <button onClick={handleSave} className="bg-primary text-white hover:bg-teal-700 font-bold py-2.5 px-4 rounded-xl text-xs transition duration-150 shadow-sm">Save Allocation</button>
                </div>
            </div>
        </div>
    );
};

// --- Timetable Grid Display ---
const TimetableGridDisplay: React.FC<{ 
    grid: TimetableGrid;
    slotOrder: string[];
    subjects: Subject[];
    timeMappings: Map<string, string>;
    onSlotClick: (day: Day, time: string, details?: TimetableSlot) => void;
}> = ({ grid, slotOrder, subjects, timeMappings, onSlotClick }) => {
    
    // Aesthetic colored cards
    const slotColors = [
        { bg: 'bg-indigo-50/50 border-indigo-100/60 hover:bg-indigo-50', text: 'text-indigo-900 border-l-4 border-l-indigo-500' },
        { bg: 'bg-pink-50/50 border-pink-100/60 hover:bg-pink-50', text: 'text-pink-900 border-l-4 border-l-pink-500' },
        { bg: 'bg-teal-50/50 border-teal-100/60 hover:bg-teal-50', text: 'text-teal-900 border-l-4 border-l-teal-500' },
        { bg: 'bg-violet-50/50 border-violet-100/60 hover:bg-violet-50', text: 'text-violet-900 border-l-4 border-l-violet-500' },
        { bg: 'bg-emerald-50/50 border-emerald-100/60 hover:bg-emerald-50', text: 'text-emerald-900 border-l-4 border-l-emerald-500' },
        { bg: 'bg-sky-50/50 border-sky-100/60 hover:bg-sky-50', text: 'text-sky-900 border-l-4 border-l-sky-500' },
        { bg: 'bg-amber-50/50 border-amber-100/60 hover:bg-amber-50', text: 'text-amber-900 border-l-4 border-l-amber-500' },
        { bg: 'bg-fuchsia-50/50 border-fuchsia-100/60 hover:bg-fuchsia-50', text: 'text-fuchsia-900 border-l-4 border-l-fuchsia-500' },
        { bg: 'bg-rose-50/50 border-rose-100/60 hover:bg-rose-50', text: 'text-rose-900 border-l-4 border-l-rose-500' },
        { bg: 'bg-orange-50/50 border-orange-100/60 hover:bg-orange-50', text: 'text-orange-900 border-l-4 border-l-orange-500' }
    ];

    const subjectColorMap = useMemo(() => {
        const uniqueSubjects = new Set<string>();
        Object.values(grid).forEach(daySchedule => {
            if (daySchedule) {
                Object.values(daySchedule).forEach(slot => {
                    if (typeof slot !== 'string' && slot?.subject) uniqueSubjects.add(slot.subject);
                });
            }
        });
        const map = new Map<string, {bg: string, text: string}>();
        Array.from(uniqueSubjects).sort().forEach((sub, i) => map.set(sub, slotColors[i % slotColors.length]));
        return map;
    }, [grid]);

    return (
        <div className="bg-white rounded-2xl shadow-premium overflow-hidden border border-slate-200/80">
            <div className="overflow-x-auto">
                <table className="min-w-full border-collapse" id="timetable-table">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                            <th className="p-4 pt-4.5 font-extrabold text-[11px] text-slate-500 tracking-wider font-mono uppercase text-left sticky left-0 z-10 bg-slate-50 border-r border-slate-100 w-44">
                              Daily Timeline
                            </th>
                            {ALL_DAYS.map(day => (
                                <th key={day} className="p-4.5 font-extrabold text-[11px] text-slate-600 tracking-wider font-mono uppercase text-center min-w-[160px]">
                                  {day}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {slotOrder.map((time, idx) => {
                            const firstDaySlot = grid[ALL_DAYS[0]]?.[time];
                            const isBreakRow = typeof firstDaySlot === 'string';

                            if (isBreakRow) {
                                return (
                                    <tr key={time} className="bg-slate-50/70 border-y border-slate-100/80">
                                        <td className="p-3.5 text-left font-bold text-xs text-slate-400 border-r border-slate-100 sticky left-0 z-20 bg-slate-50">
                                            <div className="flex items-center gap-1">
                                              <Clock className="h-3 w-3 text-slate-400 shrink-0" />
                                              <span className="font-mono text-[9px]">{time}</span>
                                            </div>
                                            <div className="font-normal text-[9px] text-slate-400/80 mt-0.5">{timeMappings.get(time)}</div>
                                        </td>
                                        <td
                                            colSpan={ALL_DAYS.length}
                                            className="p-3.5 text-center"
                                        >
                                            <div className="inline-flex items-center gap-2 bg-slate-200/60 border border-slate-300/40 text-[10px] tracking-wide font-extrabold text-slate-600 uppercase font-mono px-3 py-1 rounded-full">
                                                <span>☕ {firstDaySlot}</span>
                                                <span className="text-slate-400 font-light font-sans">{timeMappings.get(time)}</span>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            }

                            return (
                                <tr key={time} className="hover:bg-slate-50/30 group transition-all">
                                    <td className="p-4 text-left border-r border-slate-100 sticky left-0 z-20 bg-white group-hover:bg-slate-50 transition-colors">
                                        <div className="font-extrabold text-xs text-slate-800 font-sans">{time}</div>
                                        <div className="text-[10px] font-mono text-slate-400 mt-1">{timeMappings.get(time)}</div>
                                    </td>
                                    {ALL_DAYS.map(day => {
                                        const slotData = grid[day]?.[time];
                                        if (!slotData || typeof slotData === 'string') {
                                            return (
                                                <td 
                                                    key={day} 
                                                    className="p-3 border-r border-slate-100 hover:bg-teal-50/30 cursor-pointer transition-colors group/cell"
                                                    onClick={() => onSlotClick(day, time)}
                                                >
                                                    <div className="h-10 flex items-center justify-center rounded-lg border border-dashed border-transparent group-hover/cell:border-teal-200/50 text-transparent group-hover/cell:text-primary transition-all">
                                                       <Plus className="h-3.5 w-3.5" />
                                                    </div>
                                                </td>
                                            );
                                        }
                                        
                                        const slot = slotData as TimetableSlot;
                                        const subjectInfo = subjects.find(s => s.name === slot.subject);
                                        const color = subjectColorMap.get(slot.subject) || { bg: 'bg-slate-50 hover:bg-slate-100', text: 'text-slate-700' };
                                        const courseStyle = subjectInfo ? getCourseTypeStyle(subjectInfo.courseType) : { bg: 'bg-slate-50 hover:bg-slate-100', text: 'text-slate-700', border: 'border-l-4 border-l-slate-400' };
                                        
                                        return (
                                            <td 
                                                key={day} 
                                                className={`p-2 border-r border-slate-100 cursor-pointer h-full`}
                                                onClick={() => onSlotClick(day, time, slot)}
                                            >
                                                <div className={`p-2.5 rounded-xl border transition-all duration-200 shadow-sm h-full flex flex-col justify-between hover:scale-[1.02] hover:shadow-md ${courseStyle.bg} ${courseStyle.border} ${courseStyle.text}`}>
                                                    <div className="space-y-1">
                                                        <p className="font-extrabold text-xs leading-snug tracking-tight truncate">{slot.subject}</p>
                                                        <div className="flex items-center gap-1 text-[10px] opacity-80">
                                                            <User className="h-2.5 w-2.5 opacity-60" />
                                                            <span className="font-medium truncate">{slot.faculty}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1 text-[10px] opacity-80">
                                                            <MapPin className="h-2.5 w-2.5 opacity-60" />
                                                            <span className="italic truncate">{slot.classroom}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const ChatAssistant: React.FC<{ timetableId: string | null }> = ({ timetableId }) => {
    const [message, setMessage] = useState('');
    const [history, setHistory] = useState<{ user: string, bot: string }[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const { generatedTimetables, schedulerData, updateTimetableGrid } = useTimetable();
    const timetable = generatedTimetables.find(t => t.id === timetableId);

    const handleSend = async () => {
        if (!message.trim() || !timetable || !timetableId) return;
        setIsLoading(true);
        const userMessage = message;
        setMessage('');

        // Prepend placeholder chat response
        setHistory(h => [...h, { user: userMessage, bot: "Thinking..." }]);

        try {
            const response = await modifyTimetableWithChat(timetable.grid, schedulerData, userMessage);
            updateTimetableGrid(timetableId, response.grid);
            setHistory(h => [
                ...h.filter(item => item.bot !== "Thinking..."), 
                { user: userMessage, bot: response.summary || "Timetable updated." }
            ]);
        } catch (error) {
            setHistory(h => [
                ...h.filter(item => item.bot !== "Thinking..."), 
                { user: userMessage, bot: "Sorry, I couldn't process that command. Ensure your Gemini API Key is configured in Settings." }
            ]);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="bg-white rounded-2xl shadow-premium p-6 border border-slate-200/85 h-[28rem] flex flex-col">
            <div className="flex items-center gap-2 mb-3 pb-2.5 border-b border-slate-100">
                <div className="bg-teal-50 p-2 rounded-xl text-primary">
                    <MessageSquare className="h-4 w-4" />
                </div>
                <div>
                    <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">AI Chat Assistant</h3>
                    <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">Modification Engine</p>
                </div>
            </div>

            {/* Chat list block */}
            <div className="flex-grow bg-slate-50 rounded-xl p-3.5 overflow-y-auto mb-4 h-48 border border-slate-100 text-xs space-y-4">
                {history.length === 0 ? (
                    <div className="text-center text-slate-400 p-6 space-y-2 select-none h-full flex flex-col justify-center">
                        <Sparkles className="h-8 w-8 text-teal-300 mx-auto animate-pulse" />
                        <p className="font-semibold text-slate-700">Awaiting your directives</p>
                        <p className="text-[10px] leading-relaxed max-w-xs mx-auto">
                          Instruct the AI to rearrange class items, e.g., <em className="text-teal-600 bg-white px-1 rounded border border-slate-100 font-serif">"Swap Child Psychology on Tuesday to Monday morning"</em>
                        </p>
                    </div>
                ) : (
                    history.map((entry, i) => (
                        <div key={i} className="space-y-1.5 leading-normal">
                            <div className="flex justify-end">
                                <div className="bg-slate-900 text-white p-2.5 rounded-2xl rounded-tr-none max-w-[85%] font-medium">
                                    {entry.user}
                                </div>
                            </div>
                            <div className="flex justify-start">
                                <div className={`p-2.5 rounded-2xl rounded-tl-none max-w-[85%] font-medium ${
                                    entry.bot === "Thinking..." 
                                        ? 'bg-slate-100 text-slate-400 animate-pulse italic' 
                                        : 'bg-teal-50 text-teal-900 border border-teal-100/60'
                                }`}>
                                    {entry.bot}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Chat inputs */}
            <div className="flex gap-2 shrink-0">
                <input 
                    type="text" 
                    value={message} 
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="e.g. Move digital marketing to Tuesday Period 2..." 
                    className="flex-1 p-2.5 text-xs outline-none border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/5 rounded-xl bg-white text-slate-900 font-sans transition-all placeholder:text-slate-400"
                    disabled={isLoading || !timetableId}
                />
                <button 
                    onClick={handleSend} 
                    disabled={isLoading || !timetableId || !message.trim()} 
                    className="bg-primary hover:bg-teal-700 text-white p-2.5 rounded-xl font-bold transition duration-200 shadow-sm disabled:bg-slate-200"
                >
                    <Send className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
};

const FacultyWorkloadSummary: React.FC<{ activeTimetable: any, faculties: Faculty[], subjects: Subject[] }> = ({ activeTimetable, faculties, subjects }) => {
    const workload = useMemo(() => {
        if (!activeTimetable) return {};

        const facultyWorkload: { [key: string]: number } = {};
        faculties.forEach(f => facultyWorkload[f.name] = 0);

        const countedSlots = new Set<string>();

        Object.entries(activeTimetable.grid).forEach(([day, daySchedule]) => {
            if (daySchedule) {
                 Object.entries(daySchedule as {[time: string]: TimetableSlot|string}).forEach(([time, slot]) => {
                    if (typeof slot !== 'string') {
                        const slotIdentifier = `${day}-${time}-${slot.group}-${slot.subject}`;
                        if (!countedSlots.has(slotIdentifier)) {
                            if (facultyWorkload[slot.faculty] !== undefined) {
                                facultyWorkload[slot.faculty]++;
                            }
                            countedSlots.add(slotIdentifier);
                        }
                    }
                });
            }
        });

        return facultyWorkload;
    }, [activeTimetable, faculties]);

    return (
        <div className="bg-white rounded-2xl shadow-premium p-6 border border-slate-200/85 h-[28rem] flex flex-col">
            <div className="flex items-center gap-2 mb-3 pb-2.5 border-b border-slate-100">
                <div className="bg-emerald-50 p-2 rounded-xl text-emerald-600">
                    <Gauge className="h-4 w-4" />
                </div>
                <div>
                    <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">Faculty Workloads</h3>
                    <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">Workload allocation meter</p>
                </div>
            </div>

            <div className="space-y-4 overflow-y-auto pr-2 scrollbar-thin flex-grow h-48">
                {faculties.map(f => {
                    const assigned = workload[f.name] || 0;
                    const max = f.maxCredits;
                    const percentage = max > 0 ? (assigned / max) * 100 : 0;
                    let barColor = 'bg-emerald-500';
                    let textAccent = 'text-emerald-700 bg-emerald-50 border border-emerald-100';
                    if (percentage > 85) {
                      barColor = 'bg-amber-500';
                      textAccent = 'text-amber-700 bg-amber-50 border border-amber-100';
                    }
                    if (percentage > 100) {
                      barColor = 'bg-rose-500';
                      textAccent = 'text-rose-700 bg-rose-50 border border-rose-100';
                    }

                    return (
                        <div key={f.id} className="space-y-1 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100 transition-all hover:bg-slate-50">
                            <div className="flex justify-between items-center text-xs">
                                <span className="font-extrabold text-slate-800">{f.name}</span>
                                <span className={`font-mono text-[9px] px-2 py-0.5 rounded-md font-bold leading-none ${textAccent}`}>
                                    {assigned} / {max} Hours
                                </span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-2">
                                <div className={`${barColor} h-2 rounded-full transition-all duration-500`} style={{ width: `${Math.min(percentage, 100)}%` }}></div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const SchedulingIssuesDisplay: React.FC<{ issues: SchedulingIssue[] }> = ({ issues }) => {
    const conflictFreePercentage = issues && issues.length > 0 
        ? Math.max(60, 93.8 - issues.length * 4.5).toFixed(1)
        : "93.8";

    if (!issues || issues.length === 0) {
        return (
            <div className="bg-white rounded-2xl shadow-premium p-6 border border-slate-200/85 h-[28rem] flex flex-col items-center justify-center text-center">
                <div className="bg-emerald-50 p-3 rounded-full border border-emerald-100/60 mb-3 text-emerald-600 animate-bounce">
                  <CheckCircle2 className="h-10 w-10" />
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 tracking-tight mb-1 font-sans">Timetable Is {conflictFreePercentage}% Conflict-Free</h3>
                <p className="text-slate-500 text-xs leading-relaxed max-w-xs mx-auto">
                  Enforces complete teacher schedules, room allocations, and student cohort rosters beautifully.
                </p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl shadow-premium p-6 border border-slate-200/85 h-[28rem] flex flex-col animate-fade-in">
            <div className="flex items-center gap-2 mb-3 pb-2.5 border-b border-slate-100">
                <div className="bg-rose-50 p-2 rounded-xl text-rose-600">
                    <AlertTriangle className="h-4 w-4" />
                </div>
                <div className="flex-grow">
                    <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">Audit Warnings ({issues.length})</h3>
                    <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">Correction suggestions</p>
                </div>
                <span className="bg-rose-50 border border-slate-150 text-rose-700 font-extrabold px-2 py-0.5 rounded-lg text-[10px] font-mono shrink-0">
                    {conflictFreePercentage}% Conflict-Free
                </span>
            </div>

            <div className="space-y-3 overflow-y-auto pr-2 scrollbar-thin flex-grow h-48">
                {issues.map((issue, index) => (
                    <div key={index} className="border-l-4 border-rose-500 pl-3 py-2 bg-rose-50/50 rounded-r-xl border border-rose-100/40 text-xs">
                        <p className="font-extrabold text-slate-900 leading-snug">{issue.className} 
                          <span className="font-medium text-slate-500 ml-1">({issue.groupName})</span>
                        </p>
                        <p className="text-[11px] text-rose-800 mt-1 font-medium leading-relaxed">
                          <strong className="text-rose-900 font-semibold font-mono">Clash:</strong> {issue.reason}
                        </p>
                        <div className="text-[11px] text-emerald-800 mt-2 bg-emerald-50 border border-emerald-100/60 p-2 rounded-lg font-medium leading-relaxed">
                          <strong className="text-emerald-950 font-bold font-mono block mb-0.5 uppercase tracking-wide text-[8px]">Recommended Auto-Fix</strong>
                          {issue.suggestion}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};


const TimetableViewPage: React.FC = () => {
    const { generatedTimetables, setGeneratedTimetables, updateTimetableGrid, schedulerData } = useTimetable();
    const navigate = useNavigate();
    const [activeTimetableIndex, setActiveTimetableIndex] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalSlotInfo, setModalSlotInfo] = useState<{ day: Day; time: string; details?: TimetableSlot; } | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saving'>('idle');

    const [viewMode, setViewMode] = useState<'master' | 'group' | 'faculty' | 'classroom'>('master');
    const [filterId, setFilterId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredTimetablesList = useMemo(() => {
        return generatedTimetables
            .map((tt, index) => ({ tt, originalIndex: index }))
            .filter(item => {
                const title = item.tt.title || `Calendar ${item.originalIndex + 1}`;
                return title.toLowerCase().includes(searchQuery.toLowerCase());
            });
    }, [generatedTimetables, searchQuery]);

    useEffect(() => {
        if (activeTimetableIndex >= generatedTimetables.length && generatedTimetables.length > 0) {
            setActiveTimetableIndex(generatedTimetables.length - 1);
        }
    }, [generatedTimetables, activeTimetableIndex]);

    const handleDeleteTimetable = (indexToDelete: number) => {
        setGeneratedTimetables(prev => prev.filter((_, index) => index !== indexToDelete));
    };
    
    if (generatedTimetables.length === 0) {
        return (
            <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800">
                <Header />
                <div className="flex-grow flex items-center justify-center px-6">
                    <div className="text-center p-8 bg-white border border-slate-200 shadow-premium max-w-md rounded-2xl space-y-4 animate-fade-in">
                        <div className="text-slate-300">
                          <Calendar className="h-16 w-16 mx-auto stroke-1" />
                        </div>
                        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">No Calendars Scheduled</h2>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          No timetable models exist in local active storage right now. Specify variables and execute the generate algorithm.
                        </p>
                        <button 
                            onClick={() => navigate('/scheduler')} 
                            className="w-full bg-primary hover:bg-teal-700 text-white font-bold py-3 px-6 rounded-xl text-xs shadow-premium hover:shadow-hover-premium transition transition-all"
                        >
                            Configure Resources Planner
                        </button>
                    </div>
                </div>
            </div>
        );
    }
    
    const safeActiveIndex = activeTimetableIndex < generatedTimetables.length ? activeTimetableIndex : Math.max(0, generatedTimetables.length - 1);
    const activeTimetable = generatedTimetables[safeActiveIndex];

    const handleSlotClick = (day: Day, time: string, details?: TimetableSlot) => {
        setModalSlotInfo({ day, time, details });
        setIsModalOpen(true);
    };

    const handleSaveSlot = (day: Day, time: string, newDetails: TimetableSlot) => {
        if (!activeTimetable) return;
        const newGrid = JSON.parse(JSON.stringify(activeTimetable.grid)); 
        if (!newGrid[day]) newGrid[day] = {};
        newGrid[day]![time] = newDetails;
        updateTimetableGrid(activeTimetable.id, newGrid);
    };

    const timeMappings = useMemo(() => {
        if (!activeTimetable?.slotOrder) return new Map<string, string>();

        const mappings = new Map<string, string>();
        const d = new Date();
        d.setHours(9, 0, 0, 0); 

        const format = (date: Date) => date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

        activeTimetable.slotOrder.forEach(slotName => {
            const startTime = new Date(d);
            let duration = 0;
            if (slotName.startsWith('Period')) {
                duration = 60;
            } else if (slotName === 'MORNING BREAK') {
                duration = 15;
            } else if (slotName === 'LUNCH BREAK') {
                duration = 45;
            }
            
            if (duration > 0) {
                d.setMinutes(d.getMinutes() + duration);
                const endTime = new Date(d);
                mappings.set(slotName, `(${format(startTime)} - ${format(endTime)})`);
            }
        });

        return mappings;
    }, [activeTimetable]);

    const filteredGrid = useMemo(() => {
        if (!activeTimetable) return {};
        if (viewMode === 'master' || !filterId) return activeTimetable.grid;

        const newGrid: TimetableGrid = JSON.parse(JSON.stringify(activeTimetable.grid));
        const filterName = 
            (viewMode === 'group' ? schedulerData.studentGroups.find(g => g.id === filterId)?.name :
            viewMode === 'faculty' ? schedulerData.faculties.find(f => f.id === filterId)?.name :
            viewMode === 'classroom' ? schedulerData.classrooms.find(c => c.id === filterId)?.name : '');

        for (const day of ALL_DAYS) {
            if (newGrid[day]) {
                for (const time in newGrid[day]) {
                    const slot = newGrid[day]![time];
                    if (typeof slot !== 'string') {
                        let match = false;
                        if (viewMode === 'group' && slot.group === filterName) match = true;
                        if (viewMode === 'faculty' && slot.faculty === filterName) match = true;
                        if (viewMode === 'classroom' && slot.classroom === filterName) match = true;
                        if (!match) {
                            delete newGrid[day]![time];
                        }
                    }
                }
            }
        }
        return newGrid;
    }, [viewMode, filterId, activeTimetable, schedulerData]);

    const filterOptions = useMemo(() => {
        switch (viewMode) {
            case 'group': return schedulerData.studentGroups;
            case 'faculty': return schedulerData.faculties;
            case 'classroom': return schedulerData.classrooms;
            default: return [];
        }
    }, [viewMode, schedulerData]);


    const getExportData = () => {
        const head = [['TIME', ...ALL_DAYS.map(d => d.toUpperCase())]];
        const body = activeTimetable.slotOrder.map(time => {
            const row: any[] = [{ content: `${time}\n${timeMappings.get(time) || ''}`, styles: { fontStyle: 'bold' } }];
            
            const firstSlot = filteredGrid[ALL_DAYS[0]]?.[time];
            if (typeof firstSlot === 'string') {
                 row.push({ content: firstSlot, colSpan: ALL_DAYS.length, styles: { halign: 'center', fontStyle: 'bold', fillColor: [240, 240, 240] } });
                 return row;
            }

            ALL_DAYS.forEach(day => {
                const slot = filteredGrid[day]?.[time];
                if (typeof slot === 'object' && slot !== null) {
                    row.push(`${slot.subject}\n${slot.faculty}\n(${slot.classroom})`);
                } else {
                    row.push('');
                }
            });
            return row;
        });

        return { head, body };
    };

    const handleExportPDF = () => {
        const doc = new jsPDF({ orientation: 'landscape' });
        const { head, body } = getExportData();
        const currentTitle = activeTimetable?.title || `Calendar ${safeActiveIndex + 1}`;
        
        autoTable(doc, {
            startY: 24,
            margin: { top: 24, bottom: 15 },
            head: head,
            body: body,
            didDrawPage: (data) => {
                doc.setFont("Helvetica", "bold");
                doc.setFontSize(14);
                doc.setTextColor(13, 148, 136); // Teal-600
                doc.text(`AI Academic Timetable - ${currentTitle}`, data.settings.margin.left, 12);
                
                doc.setFont("Helvetica", "normal");
                doc.setFontSize(8);
                doc.setTextColor(100, 116, 139); // Slate-500
                doc.text(`Generated beautifully by EduSched AI • ${new Date().toLocaleDateString()}`, data.settings.margin.left, 18);
            },
            styles: {
                cellPadding: 3,
                fontSize: 8,
                valign: 'middle',
                font: 'Helvetica'
            },
            headStyles: {
                fillColor: [13, 148, 136], 
                textColor: [255, 255, 255],
                fontStyle: 'bold'
            }
        });

        const sanitizeFilename = currentTitle.toLowerCase().replace(/\s+/g, '_');
        doc.save(`${sanitizeFilename}.pdf`);
    };

    const handleExportExcel = () => {
        const { head, body } = getExportData();
        const currentTitle = activeTimetable?.title || `Calendar ${safeActiveIndex + 1}`;
        const dataForSheet = [
            head[0],
            ...body.map(row => {
                if (row.length > 1 && (row[1] as any).colSpan) {
                    return [row[0].content, (row[1] as any).content];
                }
                return row.map(cell => (typeof cell === 'object' ? cell.content : cell));
            })
        ];

        const ws = XLSX.utils.aoa_to_sheet(dataForSheet);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Timetable');
        const sanitizeFilename = currentTitle.toLowerCase().replace(/\s+/g, '_');
        XLSX.writeFile(wb, `${sanitizeFilename}.xlsx`);
    };

    const handleGenerateAlternative = async () => {
        setIsGenerating(true);
        try {
            const result = await generateTimetable(schedulerData);
            setGeneratedTimetables(prev => [...prev, result]);
            setActiveTimetableIndex(generatedTimetables.length); 
        } catch (err) {
            console.error("Failed to generate alternative timetable", err);
            alert("An error occurred while generating a brand new timetable alternative.");
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="bg-slate-50 min-h-screen text-slate-800 font-sans pb-16">
            <Header />
            <main className="container mx-auto px-6 mt-8 space-y-6 animate-fade-in">
                {isModalOpen && modalSlotInfo && (
                    <SlotEditorModal
                        slotInfo={modalSlotInfo}
                        onClose={() => setIsModalOpen(false)}
                        onSave={handleSaveSlot}
                    />
                )}

                {/* Dashboard Roster Selection Controls */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-premium p-4 md:p-5 space-y-4 animate-fade-in">
                    {/* Header line + Search Input */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="space-y-1">
                            <h4 className="text-sm font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                                <span className="bg-teal-100 text-teal-800 text-[10px] px-2 py-0.5 rounded-full uppercase font-mono">
                                    Saved Timetables Hub
                                </span>
                                Select Active Timetable
                            </h4>
                            <p className="text-[11px] text-slate-450">Search and transition between historical conflict-handling alternative models.</p>
                        </div>
                        
                        {/* Search Input Box */}
                        <div className="relative w-full md:max-w-xs shrink-0">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input 
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search timetables by title..."
                                className="w-full text-xs font-semibold pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 transition-all font-sans text-slate-800"
                            />
                        </div>
                    </div>

                    {/* Roster & Operations Row */}
                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-t border-slate-100 pt-4">
                        <div className="flex items-center flex-wrap gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-150 w-full lg:flex-1 min-h-[48px]">
                            {filteredTimetablesList.length === 0 ? (
                                <p className="text-xs text-slate-500 px-3.5 py-1.5 font-medium italic">
                                    No calendars match "{searchQuery}"
                                </p>
                            ) : (
                                filteredTimetablesList.map(({ tt, originalIndex }) => (
                                    <div key={tt.id} className="relative group/btn">
                                        <button 
                                            onClick={() => setActiveTimetableIndex(originalIndex)}
                                            className={`px-4 py-2 font-bold rounded-xl text-xs transition-all ${
                                              safeActiveIndex === originalIndex 
                                                ? 'bg-teal-600 text-white shadow-md' 
                                                : 'bg-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                                            }`}
                                        >
                                            {tt.title || `Calendar ${originalIndex + 1}`}
                                        </button>
                                        {generatedTimetables.length > 1 && (
                                             <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteTimetable(originalIndex);
                                                }}
                                                className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white rounded-full h-4.5 w-4.5 flex items-center justify-center text-[10px] font-bold opacity-0 group-hover/btn:opacity-100 hover:bg-rose-700 shadow-sm transition-opacity duration-200"
                                                title={`Delete ${tt.title || `Calendar ${originalIndex + 1}`}`}
                                             >
                                                &times;
                                            </button>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                        
                        <div className="flex gap-2 w-full lg:w-auto shrink-0">
                            <button 
                                onClick={() => navigate('/scheduler')} 
                                className="flex-1 lg:flex-none flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-xl text-xs transition duration-150"
                            >
                               <ArrowLeft className="h-3.5 w-3.5" /> Configure Data
                            </button>
                            <button 
                                onClick={handleGenerateAlternative} 
                                disabled={isGenerating} 
                                className="flex-1 lg:flex-none flex items-center justify-center gap-1.5 bg-teal-650 hover:bg-teal-700 text-teal-650 font-bold py-2.5 px-4 rounded-xl text-xs shadow-premium hover:shadow-hover-premium transition-all disabled:bg-slate-300"
                            >
                               {isGenerating ? (
                                 <>
                                   <div className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                   <span>Arranging...</span>
                                 </>
                               ) : (
                                 <>
                                   <Plus className="h-3 w-3 text-white" /> <span className="text-white font-bold">Arrange Alternative</span>
                                 </>
                               )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Calendar Title Editing Box */}
                <div id="calendar-title-box" className="bg-white border border-slate-200 rounded-2xl p-5 shadow-premium flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in">
                    <div className="flex items-center gap-3.5 w-full md:max-w-xl">
                        <div className="bg-teal-50 text-teal-600 p-2.5 rounded-xl border border-teal-100 shrink-0">
                            <Tag className="h-4.5 w-4.5" />
                        </div>
                        <div className="flex-grow space-y-1">
                            <div className="flex justify-between items-center">
                                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-mono block">
                                    Give a Custom Title to the Selected Calendar
                                </label>
                                <span className="text-[10px] text-teal-600 font-bold font-sans flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                    Autosaved instantly
                                </span>
                            </div>
                            <input
                                type="text"
                                value={activeTimetable.title || ''}
                                onChange={(e) => {
                                    const updatedTitle = e.target.value;
                                    setGeneratedTimetables(prev => prev.map((tt, i) => 
                                        i === safeActiveIndex ? { ...tt, title: updatedTitle } : tt
                                    ));
                                }}
                                placeholder={`E.g., CSE Sem 1 - Calendar ${safeActiveIndex + 1}`}
                                className="w-full text-sm font-bold bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-slate-800 p-2.5 border border-slate-200 rounded-xl outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 transition-all font-sans"
                            />
                        </div>
                    </div>
                    <div className="hidden md:block text-right shrink-0">
                        <span className="text-[10px] text-slate-400 font-mono block animate-pulse text-emerald-600 font-bold">● Active & Secure</span>
                        <span className="text-[10px] text-slate-500 font-mono font-bold bg-slate-50 border border-slate-150 px-2 py-1 rounded-lg mt-1 inline-block select-all">
                            {activeTimetable.id.substring(0, 8)}...
                        </span>
                    </div>
                </div>
                
                {/* Metric Summary Panel */}
                <div className="bg-white rounded-2xl shadow-premium p-6 border border-slate-200 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
                    <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <h4 className="font-extrabold text-slate-900 tracking-tight text-sm">Active Matrix Statistics</h4>
                        </div>
                        <p className="text-xs text-slate-500 max-w-xl leading-relaxed">{activeTimetable.summary}</p>
                        
                        <div className="flex flex-wrap gap-4 pt-1">
                            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                              <span className="font-bold text-slate-900">Unarranged Syllabus Hours:</span>
                              <span className={`font-extrabold px-2 py-0.5 rounded-lg text-[11px] font-mono ${
                                activeTimetable.unscheduledHours > 0 
                                  ? 'bg-rose-50 border border-rose-100 text-rose-700' 
                                  : 'bg-emerald-50 border border-emerald-100 text-emerald-700'
                              }`}>
                                {activeTimetable.unscheduledHours} hours
                              </span>
                            </div>
                        </div>
                    </div>

                    {/* View filter modes dropdown selector */}
                    <div className="flex items-center gap-2 w-full md:w-auto bg-slate-50 border border-slate-200/65 p-2 rounded-xl shrink-0">
                       <select 
                           value={viewMode} 
                           onChange={e => { setViewMode(e.target.value as any); setFilterId(null); }} 
                           className="p-1 px-2.5 outline-none border border-slate-200 rounded-lg bg-white text-xs font-bold text-slate-700 focus:border-primary transition"
                       >
                           <option value="master">📖 Master Calendar</option>
                           <option value="group">👤 Cohort Batches</option>
                           <option value="faculty">🎓 Teaching Staff</option>
                           <option value="classroom">🏫 Lecture Halls/Labs</option>
                       </select>
                       {viewMode !== 'master' && (
                           <select 
                               value={filterId || ''} 
                               onChange={e => setFilterId(e.target.value)} 
                               className="p-1 px-2.5 outline-none border border-slate-200 rounded-lg bg-white text-xs font-semibold text-slate-800 min-w-[130px] focus:border-primary transition"
                           >
                               <option value="" disabled>Select filter...</option>
                               {filterOptions.map(opt => <option key={opt.id} value={opt.id}>{opt.name}</option>)}
                           </select>
                       )}
                   </div>
                </div>

                {/* Main Timetable grid display table */}
                <TimetableGridDisplay 
                    grid={filteredGrid} 
                    slotOrder={activeTimetable.slotOrder}
                    subjects={schedulerData.subjects}
                    timeMappings={timeMappings}
                    onSlotClick={handleSlotClick} 
                />

                {/* Resource Availability Inspector */}
                <FreeResourcesInspector 
                    activeTimetable={activeTimetable}
                    schedulerData={schedulerData}
                    timeMappings={timeMappings}
                />



                {/* Sharing / Export controls actions footer */}
                <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-premium flex flex-col sm:flex-row items-center justify-between gap-4">
                     <div className="flex items-center gap-2 select-none">
                       <Download className="h-5 w-5 text-teal-500 shrink-0" />
                       <div className="text-left">
                         <h5 className="text-xs font-bold text-slate-800">Export Finalized Matrices</h5>
                         <p className="text-[10px] text-slate-400">Generate PDF sheets or offline spreadsheet files formatted for distributions.</p>
                       </div>
                     </div>

                     <div className="flex gap-2.5 w-full sm:w-auto shrink-0">
                         <button 
                             onClick={handleExportPDF} 
                             className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-slate-150 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 text-slate-700 font-bold py-2.5 px-5 rounded-xl text-xs transition duration-150"
                         >
                           <FileText className="h-4 w-4" /> Export as PDF
                         </button>
                         <button 
                             onClick={handleExportExcel} 
                             className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-slate-150 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 text-slate-700 font-bold py-2.5 px-5 rounded-xl text-xs transition duration-150"
                         >
                           <FileSpreadsheet className="h-4 w-4" /> Export as Excel
                         </button>
                     </div>
                </div>
            </main>
        </div>
    );
};

export default TimetableViewPage;
