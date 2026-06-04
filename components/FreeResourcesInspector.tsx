import React, { useState, useMemo } from 'react';
import { GeneratedTimetable, SchedulerInputData, Day, ALL_DAYS, TimetableSlot } from '../types';
import { Clock, User, MapPin, Search, Calendar, ChevronRight } from 'lucide-react';

interface FreeResourcesInspectorProps {
  activeTimetable: GeneratedTimetable;
  schedulerData: SchedulerInputData;
  timeMappings: Map<string, string>;
}

const FreeResourcesInspector: React.FC<FreeResourcesInspectorProps> = ({
  activeTimetable,
  schedulerData,
  timeMappings,
}) => {
  const [selectedDay, setSelectedDay] = useState<Day>(ALL_DAYS[0]);
  const [selectedPeriod, setSelectedPeriod] = useState<string>('');

  // Get all periods (skipping breaks but we can also inspect break times)
  const periodsList = useMemo(() => {
    return activeTimetable.slotOrder || [];
  }, [activeTimetable]);

  // Set default period once loaded
  React.useEffect(() => {
    if (periodsList.length > 0 && !selectedPeriod) {
      // Prefer first non-break period if available
      const firstClassPeriod = periodsList.find(p => p.startsWith('Period'));
      setSelectedPeriod(firstClassPeriod || periodsList[0]);
    }
  }, [periodsList, selectedPeriod]);

  // Calculations for free/occupied resources
  const resourceStatus = useMemo(() => {
    if (!selectedDay || !selectedPeriod) {
      return { freeFaculty: [], freeClassrooms: [], occupiedSlot: null, isBreak: false };
    }

    const daySchedule = activeTimetable.grid[selectedDay] || {};
    const slotData = daySchedule[selectedPeriod];

    const isBreak = typeof slotData === 'string';

    const occupiedFacultyNames = new Set<string>();
    const occupiedClassroomNames = new Set<string>();
    let occupiedSlot: TimetableSlot | null = null;

    if (slotData && typeof slotData === 'object') {
      occupiedSlot = slotData as TimetableSlot;
      if (occupiedSlot.faculty) occupiedFacultyNames.add(occupiedSlot.faculty);
      if (occupiedSlot.classroom) occupiedClassroomNames.add(occupiedSlot.classroom);
    }

    // Free Faculty = All faculties whose names are NOT occupied
    const freeFaculty = schedulerData.faculties.filter(
      f => !occupiedFacultyNames.has(f.name)
    ).map(f => {
      // Check if this day is a preferred day for this faculty member
      const isPreferredDay = f.preferences?.days?.includes(selectedDay);
      return {
        ...f,
        isPreferredDay,
      };
    });

    // Free Classrooms = All classrooms whose names are NOT occupied
    const freeClassrooms = schedulerData.classrooms.filter(
      c => !occupiedClassroomNames.has(c.name)
    );

    return {
      freeFaculty,
      freeClassrooms,
      occupiedSlot,
      isBreak,
    };
  }, [selectedDay, selectedPeriod, activeTimetable, schedulerData]);

  const { freeFaculty, freeClassrooms, occupiedSlot, isBreak } = resourceStatus;

  return (
    <div id="resources-availability-inspector" className="bg-white rounded-2xl shadow-premium border border-slate-200 p-6 animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-4 gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Search className="h-4.5 w-4.5 text-teal-600" />
            🏫 Resource Availability Inspector
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Check free classrooms and teaching staff for extra-curricular bookings, substitutions, or other purpose allocations.
          </p>
        </div>
        <span className="bg-teal-50 text-teal-700 font-extrabold px-2.5 py-1 rounded-xl text-[10px] font-mono border border-teal-100 uppercase shrink-0">
          Live Tracker
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Day & Hour Selectors Side */}
        <div className="lg:col-span-4 space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-mono block">
              1. Select Target Day
            </label>
            <div className="grid grid-cols-3 gap-1.5 bg-slate-50 p-1.5 rounded-xl border border-slate-200/60">
              {ALL_DAYS.map(day => (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`py-2 text-[11px] font-bold rounded-lg transition-all ${
                    selectedDay === day
                      ? 'bg-teal-600 text-white shadow-sm shadow-teal-500/10'
                      : 'text-slate-600 hover:bg-white hover:text-slate-800'
                  }`}
                >
                  {day.substring(0, 3)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-mono block">
              2. Select Hour / Period
            </label>
            <div className="space-y-1 max-h-[17rem] overflow-y-auto pr-1 scrollbar-thin">
              {periodsList.map(period => {
                const isBreakPeriod = period === 'MORNING BREAK' || period === 'LUNCH BREAK';
                const isSelected = selectedPeriod === period;
                return (
                  <button
                    key={period}
                    onClick={() => setSelectedPeriod(period)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-all text-xs flex items-center justify-between ${
                      isSelected
                        ? 'bg-teal-50/50 border-teal-500 text-teal-950 font-bold'
                        : isBreakPeriod
                        ? 'bg-slate-50 border-slate-100 hover:bg-slate-150/70 text-slate-400 font-medium font-mono'
                        : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold'
                    }`}
                  >
                    <div className="truncate">
                      <div className="flex items-center gap-1.5">
                        {isBreakPeriod ? '☕ ' : '⏰ '}
                        <span className="truncate">{period}</span>
                      </div>
                      <span className="text-[9px] text-slate-400 font-mono font-normal block mt-0.5">
                        {timeMappings.get(period) || '(9h00 - 10h00)'}
                      </span>
                    </div>
                    <ChevronRight className={`h-3 w-3 ${isSelected ? 'text-teal-600 stroke-[2.5px]' : 'text-slate-300'}`} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Available Resources Panel */}
        <div className="lg:col-span-8 bg-slate-50/30 rounded-2xl border border-slate-200/50 p-5 space-y-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-3 rounded-xl border border-slate-200/60 mb-5 gap-2">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-slate-500" />
                Selected: <strong className="text-teal-700">{selectedDay}</strong> &bull; <strong className="text-teal-700">{selectedPeriod}</strong>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {timeMappings.get(selectedPeriod) || ''}
              </span>
            </div>

            {isBreak ? (
              <div className="text-center py-10 bg-white/65 borders-dashed border border-slate-200 rounded-2xl space-y-2 mt-2">
                <p className="text-2xl">☕</p>
                <h4 className="text-xs font-bold text-slate-700">Recess / Break Interval</h4>
                <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                  All teaching staff and lecture halls are completely free and available during this break period.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Available Faculty Column */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold text-slate-800 tracking-tight flex items-center gap-1.5">
                      <User className="h-4 w-4 text-indigo-600" />
                      Free Teaching Staff ({freeFaculty.length})
                    </h4>
                    <span className="text-[10px] text-indigo-700 font-extrabold bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">
                      Available
                    </span>
                  </div>

                  {freeFaculty.length === 0 ? (
                    <p className="text-xs text-slate-400 italic bg-white p-3 border border-slate-100 rounded-xl">
                      No vacant instructors found.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-[14rem] overflow-y-auto pr-1 select-none scrollbar-thin">
                      {freeFaculty.map(f => (
                        <div
                          key={f.id}
                          className="bg-white p-2.5 rounded-xl border border-slate-200/50 flex items-center justify-between text-xs hover:border-indigo-100 transition shadow-[0_1px_3px_rgba(0,0,0,0.01)]"
                        >
                          <div>
                            <p className="font-bold text-slate-900">{f.name}</p>
                            <span className="text-[9px] text-slate-500 font-mono block mt-0.5">
                              Expertise: {f.expertise}
                            </span>
                          </div>
                          {f.isPreferredDay && (
                            <span className="text-[8px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-1.5 py-0.5 rounded font-extrabold uppercase font-mono tracking-wider">
                              Pref Day
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Available Rooms Column */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold text-slate-800 tracking-tight flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-emerald-600" />
                      Free Lecture Halls/Labs ({freeClassrooms.length})
                    </h4>
                    <span className="text-[10px] text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100">
                      Unbooked
                    </span>
                  </div>

                  {freeClassrooms.length === 0 ? (
                    <p className="text-xs text-slate-400 italic bg-white p-3 border border-slate-100 rounded-xl">
                      All campus venues fully booked.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-[14rem] overflow-y-auto pr-1 select-none scrollbar-thin">
                      {freeClassrooms.map(c => (
                        <div
                          key={c.id}
                          className="bg-white p-2.5 rounded-xl border border-slate-200/50 flex items-center justify-between text-xs hover:border-emerald-100 transition shadow-[0_1px_3px_rgba(0,0,0,0.01)]"
                        >
                          <div>
                            <p className="font-bold text-slate-900">{c.name}</p>
                            <span className="text-[9px] text-slate-500 font-mono block mt-0.5">
                              Type: {c.venueType}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded font-bold">
                            {c.capacity} Pax
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {!isBreak && occupiedSlot && (
            <div className="mt-4 p-3 bg-teal-50/30 border border-teal-100 rounded-xl text-xs text-teal-950 font-medium flex flex-wrap items-center justify-between gap-2.5">
              <span className="flex items-center gap-1">
                <span>📌</span>
                <span>Active Booking in this slot: <strong className="text-teal-900">{occupiedSlot.subject}</strong> with {occupiedSlot.faculty} at {occupiedSlot.classroom}.</span>
              </span>
              <span className="text-[10px] bg-teal-900 text-white font-mono px-2 py-0.5 rounded-md self-end font-semibold">
                Cohort: {occupiedSlot.group}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FreeResourcesInspector;
