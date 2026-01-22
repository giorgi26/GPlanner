import React from 'react';
import { LayoutGrid, CheckCircle, Clock, Tag, Filter } from 'lucide-react';

const Sidebar = ({ currentView, setView, tasks, filters, setFilters }) => {
    const activeTasksCount = tasks.filter(t => !t.completed).length;

    return (
        <aside className="w-72 bg-white border-r border-slate-200 hidden xl:flex flex-col shrink-0">
            <div className="p-8">
                <div
                    className="flex items-center gap-3 text-emerald-500 mb-10 cursor-pointer"
                    onClick={() => setView('calendar')}
                >
                    <div className="bg-emerald-500 p-2 rounded-xl shadow-lg shadow-emerald-100">
                        <LayoutGrid className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-2xl font-bold tracking-tight text-slate-900">ProPlanner</span>
                </div>

                <nav className="flex flex-col gap-1.5">
                    <SidebarItem
                        icon={<CheckCircle className="w-5 h-5" />}
                        label="My Tasks"
                        badge={activeTasksCount}
                        active={currentView === 'calendar'}
                        onClick={() => setView('calendar')}
                    />
                    <SidebarItem
                        icon={<Clock className="w-5 h-5" />}
                        label="Timeline"
                        active={currentView === 'history'}
                        onClick={() => setView('history')}
                    />
                    <SidebarItem
                        icon={<Tag className="w-5 h-5" />}
                        label="Labels"
                        onClick={() => setView('analytics')}
                    />
                </nav>
            </div>

            <div className="px-8 mt-4">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Filter className="w-3 h-3" />
                        Category
                    </h3>
                    {filters.category && (
                        <button
                            onClick={() => setFilters({ ...filters, category: null })}
                            className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 transition-colors uppercase tracking-wider bg-indigo-50 px-2 py-1 rounded-lg"
                        >
                            Clear
                        </button>
                    )}
                </div>
                <div className="space-y-3">
                    <CategoryLink
                        color="bg-indigo-400"
                        label="Project Phoenix"
                        onClick={() => setFilters({ ...filters, category: 'Project Phoenix' })}
                    />
                    <CategoryLink
                        color="bg-emerald-400"
                        label="Daily Routines"
                        onClick={() => setFilters({ ...filters, category: 'Daily Routines' })}
                    />
                    <CategoryLink
                        color="bg-rose-400"
                        label="Team Meetings"
                        onClick={() => setFilters({ ...filters, category: 'Team Meetings' })}
                    />
                </div>
            </div>

            <div className="mt-auto p-6">
                <div className="bg-indigo-50 rounded-3xl p-6 relative overflow-hidden group">
                    <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-100 rounded-full group-hover:scale-110 transition-transform duration-500 opacity-50" />
                    <h4 className="font-bold text-indigo-900 mb-2 relative z-10">Stay Focused!</h4>
                    <p className="text-xs text-indigo-600 mb-4 relative z-10">You've completed 72% of your goals this week. keep it up!</p>
                    <button
                        onClick={() => setView('analytics')}
                        className="bg-indigo-600 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-indigo-700 transition-colors relative z-10 shadow-lg shadow-indigo-200"
                    >
                        View Stats
                    </button>
                </div>
            </div>
        </aside>
    );
};

const SidebarItem = ({ icon, label, badge, active, onClick }) => (
    <div
        onClick={onClick}
        className={`flex items-center justify-between px-4 py-3 rounded-2xl cursor-pointer transition-all ${active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'
            }`}
    >
        <div className="flex items-center gap-3 font-semibold">
            {icon}
            <span>{label}</span>
        </div>
        {badge > 0 && (
            <span className="bg-white text-indigo-600 text-xs px-2 py-1 rounded-lg font-bold shadow-sm">
                {badge}
            </span>
        )}
    </div>
);

const CategoryLink = ({ color, label, onClick }) => (
    <div
        onClick={onClick}
        className="flex items-center gap-3 cursor-pointer group"
    >
        <div className={`w-2 h-2 rounded-full ${color} group-hover:scale-125 transition-transform`} />
        <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900 transition-colors">{label}</span>
    </div>
);

export default Sidebar;
