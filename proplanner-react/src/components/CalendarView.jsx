import React from 'react';
import { MoreHorizontal, Plus, Clock, ClipboardList } from 'lucide-react';
import UpdatePanel from './UpdatePanel';

const CalendarView = ({ planner }) => {
    const { weekDays, tasks, toggleTask, updateTask } = planner;
    const [selectedUpdateTask, setSelectedUpdateTask] = React.useState(null);

    const hours = Array.from({ length: 24 }, (_, i) => i);

    const getMinutes = (timeStr) => {
        const [h, m] = timeStr.split(':').map(Number);
        return h * 60 + m;
    };

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    // Helper for safe local date comparison
    const getTodayStr = () => {
        const d = new Date();
        const offset = d.getTimezoneOffset() * 60000;
        return new Date(d.getTime() - offset).toISOString().split('T')[0];
    };
    const todayStr = getTodayStr();

    const criticalTasks = tasks.filter(t => {
        if (t.completed) return false;

        // Construct task end time object securely
        const endDateStr = t.endDate || t.date;
        const [y, m, d] = endDateStr.split('-').map(Number);
        const [h, min] = t.endTime.split(':').map(Number);
        const taskEnd = new Date(y, m - 1, d, h, min);

        const now = new Date();
        const diffMs = taskEnd - now;
        const diffMins = diffMs / 60000;

        // Critical if overdue or ends within 2 hours (120 mins)
        return diffMins <= 120;
    }).sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.startTime}`);
        const dateB = new Date(`${b.date}T${b.startTime}`);
        return dateA - dateB;
    });

    // Exclude critical tasks from upcoming if they are already in critical
    const upcomingTasks = tasks.filter(t => !t.completed && !criticalTasks.find(ct => ct.id === t.id)).sort((a, b) => new Date(a.date) - new Date(b.date) || a.startTime.localeCompare(b.startTime));

    const getOverlappingGroups = (dayTasks) => {
        const sorted = [...dayTasks].sort((a, b) => getMinutes(a.startTime) - getMinutes(b.startTime));
        const groups = [];

        sorted.forEach(task => {
            const addedToGroup = groups.some(group => {
                // Check if task overlaps with any task in the group
                if (group.some(gTask => {
                    const startA = getMinutes(task.startTime);
                    const endA = getMinutes(task.endTime);
                    const startB = getMinutes(gTask.startTime);
                    const endB = getMinutes(gTask.endTime);
                    return startA < endB && endA > startB;
                })) {
                    group.push(task);
                    return true;
                }
                return false;
            });
            if (!addedToGroup) groups.push([task]);
        });
        return groups;
    };

    return (
        <div className="max-w-[1700px] mx-auto w-full h-[calc(100vh-200px)] flex gap-6">
            {/* Task Stacks Sidebar */}
            <div className="w-80 shrink-0 flex flex-col gap-6">
                {/* Critical Stack */}
                <div className="bg-white rounded-[32px] shadow-premium border border-rose-100 flex-1 overflow-hidden flex flex-col relative group">
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-rose-500 to-orange-500" />
                    <div className="p-6 pb-2">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                                Critical
                            </h3>
                            <span className="bg-rose-50 text-rose-600 text-xs font-bold px-2 py-1 rounded-full">{criticalTasks.length}</span>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-4 space-y-3">
                        {criticalTasks.length > 0 ? (
                            criticalTasks.map(task => (
                                <div key={task.id} onClick={() => planner.openTaskModal(task)} className="bg-rose-50/50 border border-rose-100 rounded-2xl p-4 cursor-pointer hover:bg-white hover:shadow-lg transition-all group/card">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-bold text-slate-800 text-sm truncate pr-2">{task.title}</h4>
                                        <div className="bg-white rounded-lg p-1 shadow-sm opacity-0 group-hover/card:opacity-100 transition-opacity shrink-0">
                                            <MoreHorizontal className="w-3 h-3 text-slate-400" />
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-rose-600 font-medium">
                                        <Clock className="w-3 h-3" />
                                        {task.startTime} - {task.endTime}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                                <Check className="w-8 h-8 mb-2" />
                                <span className="text-xs font-medium">All caught up!</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Upcoming Stack */}
                <div className="bg-white rounded-[32px] shadow-premium border border-slate-200 flex-1 overflow-hidden flex flex-col">
                    <div className="p-6 pb-2">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                                Upcoming
                            </h3>
                            <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2 py-1 rounded-full">{upcomingTasks.length}</span>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-4 space-y-3">
                        {upcomingTasks.map(task => (
                            <div key={task.id} onClick={() => planner.openTaskModal(task)} className="bg-slate-50 border border-slate-100 rounded-2xl p-4 cursor-pointer hover:bg-white hover:shadow-lg transition-all">
                                <h4 className="font-bold text-slate-700 text-sm mb-2 truncate">{task.title}</h4>
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-bold text-slate-400 bg-white px-2 py-1 rounded-md border border-slate-100">
                                        {new Date(task.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {upcomingTasks.length === 0 && (
                            <div className="p-4 text-center text-xs text-slate-400 font-medium italic">
                                No upcoming tasks scheduled.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Calendar Grid */}
            <div className="flex-1 bg-white rounded-[32px] shadow-premium border border-slate-200 overflow-hidden flex flex-col">
                {/* Day Headers - Sticky Top */}
                <div className="flex border-b border-slate-100 sticky top-0 z-30 bg-white/80 backdrop-blur-md shrink-0">
                    <div className="w-20 border-r border-slate-50 shrink-0 bg-white/80" />
                    {weekDays.map((day, i) => (
                        <div key={i} className={`flex-1 p-4 text-center border-r border-slate-50 last:border-0 ${day.toDateString() === new Date().toDateString() ? 'bg-indigo-50/50' : ''
                            }`}>
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">
                                {day.toLocaleDateString(undefined, { weekday: 'short' })}
                            </div>
                            <div className={`text-xl font-bold ${day.toDateString() === new Date().toDateString() ? 'text-indigo-600' : 'text-slate-800'
                                }`}>
                                {day.getDate()}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Grid Body - Vertical Scroll Only */}
                <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar relative">
                    <div className="flex relative">
                        {/* Time Labels */}
                        <div className="w-20 shrink-0 bg-white border-r border-slate-50">
                            {hours.map(hour => (
                                <div key={hour} className="h-[100px] flex items-start justify-center pt-2 text-[10px] font-bold text-slate-400">
                                    {`${hour.toString().padStart(2, '0')}:00`}
                                </div>
                            ))}
                        </div>

                        {/* Day Columns */}
                        <div className="flex flex-1">
                            {weekDays.map((day, dayIdx) => {
                                // FIX: Use local date string construction instead of toISOString() which converts to UTC and shifts date
                                const offset = day.getTimezoneOffset() * 60000;
                                const localDate = new Date(day.getTime() - offset);
                                const dayStr = localDate.toISOString().split('T')[0];

                                const dayTasks = tasks.filter(t => {
                                    if (t.completed) return false;
                                    const taskEndDay = t.endDate || t.date;
                                    return dayStr >= t.date && dayStr <= taskEndDay;
                                });
                                const taskGroups = getOverlappingGroups(dayTasks);

                                return (
                                    <div key={dayIdx} className="flex-1 border-r border-slate-50 last:border-0 relative bg-grid-slate-50">
                                        {/* Background Lines */}
                                        {hours.map(h => (
                                            <div key={h} className="h-[100px] border-b border-slate-50/50" />
                                        ))}

                                        {/* Tasks Groups */}
                                        {taskGroups.map((group, gIdx) => (
                                            <div key={gIdx} className="group/cluster">
                                                {group.map((task, tIdx) => {
                                                    let displayStartTime = task.startTime;
                                                    let displayEndTime = task.endTime;

                                                    if (dayStr > task.date) {
                                                        displayStartTime = "00:00";
                                                    }
                                                    const taskEndDay = task.endDate || task.date;
                                                    if (dayStr < taskEndDay) {
                                                        displayEndTime = "24:00";
                                                    }

                                                    return (
                                                        <TaskCard
                                                            key={task.id}
                                                            task={task}
                                                            index={tIdx}
                                                            total={group.length}
                                                            displayStartTime={displayStartTime}
                                                            displayEndTime={displayEndTime}
                                                            onToggle={() => toggleTask(task.id)}
                                                            onEdit={planner.openTaskModal}
                                                            onOpenUpdates={() => setSelectedUpdateTask(task)}
                                                        />
                                                    );
                                                })}
                                            </div>
                                        ))}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Update Panel */}
            {selectedUpdateTask && (
                <UpdatePanel
                    task={selectedUpdateTask}
                    onClose={() => setSelectedUpdateTask(null)}
                    onUpdate={(taskId, updates) => {
                        updateTask(taskId, updates);
                        // Update local state to show new comment immediately
                        setSelectedUpdateTask(prev => ({ ...prev, ...updates }));
                    }}
                />
            )}
        </div>
    );
};

const TaskCard = ({ task, onToggle, onEdit, onOpenUpdates, index = 0, total = 1, displayStartTime, displayEndTime }) => {
    const [startH, startM] = (displayStartTime || task.startTime)?.split(':').map(Number) || [9, 0];
    const [endH, endM] = (displayEndTime || task.endTime)?.split(':').map(Number) || [10, 0];

    const top = (startH * 100) + (startM / 60 * 100);
    const height = ((endH - startH) * 100) + ((endM - startM) / 60 * 100);

    const colors = {
        purple: 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-indigo-500/10',
        blue: 'bg-blue-50 border-blue-200 text-blue-700 ring-blue-500/10',
        green: 'bg-emerald-50 border-emerald-200 text-emerald-700 ring-emerald-500/10',
        orange: 'bg-orange-50 border-orange-200 text-orange-700 ring-orange-500/10',
        pink: 'bg-rose-50 border-rose-200 text-rose-700 ring-rose-500/10',
    };

    const colorStyle = colors[task.color] || colors.purple;

    // Side-by-side layout for overlapping tasks
    const widthPercentage = 100 / total;
    const leftPercentage = index * widthPercentage;

    return (
        <div
            className={`absolute rounded-xl border p-2 flex flex-col justify-between cursor-pointer shadow-sm hover:shadow-md transition-all duration-200 group ${colorStyle} ${task.completed ? 'opacity-50 grayscale-[0.2]' : ''}`}
            style={{
                top: `${top}px`,
                height: `${height}px`,
                minHeight: '40px', // Smaller min-height for tighter packing
                zIndex: index + 10,
                width: `${widthPercentage}%`,
                left: `${leftPercentage}%`,
                // Add a small gap between columns if total > 1
                maxWidth: total > 1 ? `calc(${widthPercentage}% - 2px)` : `${widthPercentage}%`,
            }}
            onClick={(e) => {
                e.stopPropagation();
                if (onOpenUpdates) onOpenUpdates();
            }}
        >
            {/* Content */}
            <div className="flex flex-col h-full overflow-hidden">

                {/* Re-implementing with cleaner Tailwind Arbitrary Values for robustness */}
                <div className="absolute inset-0 bg-transparent" /> {/* Click overlay */}

                <div className="flex items-start justify-between mb-1 relative z-20">
                    <h4 className={`text-sm font-bold truncate ${task.completed ? 'line-through' : ''}`}>
                        {task.title}
                    </h4>
                    <div className="flex shrink-0 ml-2">
                        <button
                            className={`p-1 mr-1 rounded-lg transition-all ${task.completed
                                    ? 'bg-indigo-100 text-indigo-600'
                                    : 'text-slate-400 hover:text-indigo-600 hover:bg-black/5 opacity-0 group-hover:opacity-100'
                                }`}
                            onClick={(e) => {
                                e.stopPropagation();
                                onToggle();
                            }}
                            title={task.completed ? "Mark as Incomplete" : "Mark as Completed"}
                        >
                            <Check className="w-4 h-4" />
                        </button>
                        <button
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-black/5 rounded-lg text-slate-400 hover:text-indigo-600"
                            onClick={(e) => {
                                e.stopPropagation();
                                onOpenUpdates();
                            }}
                            title="Log Progress"
                        >
                            <ClipboardList className="w-4 h-4" />
                        </button>
                        <button
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-black/5 rounded-lg"
                            onClick={(e) => {
                                e.stopPropagation();
                                onEdit(task);
                            }}
                        >
                            <MoreHorizontal className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Category Tag */}
                {task.category && (
                    <div className="mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/60 text-indigo-900/60 border border-indigo-100/50">
                            {task.category}
                        </span>
                    </div>
                )}

                <p className="text-[10px] font-semibold opacity-70 mt-auto">
                    {task.startTime} - {task.endTime}
                </p>
            </div>
        </div>
    );
};

const Avatar = ({ src }) => (
    <div className="w-5 h-5 rounded-full border border-white overflow-hidden shadow-sm">
        <img src={src} className="w-full h-full object-cover" alt="" />
    </div>
);

const Check = ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
    </svg>
);

export default CalendarView;
