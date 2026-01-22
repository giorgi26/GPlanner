import React from 'react';
import { ChevronLeft, ChevronRight, Plus, Calendar, History, BarChart2, Bell, Search } from 'lucide-react';

const Header = ({ planner }) => {
    const { navigateWeek, currentDate, weekDays, setView, currentView } = planner;

    const formatDateRange = () => {
        const start = weekDays[0];
        const end = weekDays[6];
        const options = { month: 'short', day: 'numeric' };
        return `${start.toLocaleDateString(undefined, options)} - ${end.toLocaleDateString(undefined, options)}, ${end.getFullYear()}`;
    };

    return (
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
            {/* Search Bar - Hidden on small screens */}
            <div className="hidden lg:flex items-center bg-slate-100 rounded-full px-4 py-2 w-72">
                <Search className="w-4 h-4 text-slate-400 mr-2" />
                <input
                    type="text"
                    placeholder="Search tasks..."
                    value={planner.searchTerm}
                    onChange={(e) => planner.setSearchTerm(e.target.value)}
                    className="bg-transparent border-none focus:outline-none text-sm w-full"
                />
            </div>

            {/* Center Navigation */}
            <div className="flex items-center bg-slate-100 p-1 rounded-full shadow-inner">
                <NavTab
                    active={currentView === 'calendar'}
                    onClick={() => setView('calendar')}
                    icon={<Calendar className="w-4 h-4" />}
                    label="Calendar"
                />
                <NavTab
                    active={currentView === 'history'}
                    onClick={() => setView('history')}
                    icon={<History className="w-4 h-4" />}
                    label="History"
                />
                <NavTab
                    active={currentView === 'analytics'}
                    onClick={() => setView('analytics')}
                    icon={<BarChart2 className="w-4 h-4" />}
                    label="Analytics"
                />
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-4">
                {currentView === 'calendar' && (
                    <div className="flex items-center bg-white border border-slate-200 rounded-full px-2 py-1 shadow-sm">
                        <button
                            onClick={() => navigateWeek(-1)}
                            className="p-1 hover:bg-slate-50 rounded-full transition-colors"
                        >
                            <ChevronLeft className="w-5 h-5 text-slate-600" />
                        </button>
                        <span className="px-4 font-semibold text-sm min-w-[180px] text-center">
                            {formatDateRange()}
                        </span>
                        <button
                            onClick={() => navigateWeek(1)}
                            className="p-1 hover:bg-slate-50 rounded-full transition-colors"
                        >
                            <ChevronRight className="w-5 h-5 text-slate-600" />
                        </button>
                    </div>
                )}

                <button
                    onClick={() => planner.openTaskModal()}
                    className="hidden sm:flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2 rounded-full font-semibold text-sm transition-all shadow-md shadow-emerald-200"
                >
                    <Plus className="w-4 h-4" />
                    <span>New Task</span>
                </button>

                <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden cursor-pointer hover:ring-2 ring-slate-100 transition-all">
                    <img src="https://ui-avatars.com/api/?name=Senior+Engineer&background=6366f1&color=fff" alt="User" />
                </div>
            </div>
        </header>
    );
};

const NavTab = ({ active, onClick, icon, label }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 px-6 py-2 rounded-full text-sm font-semibold transition-all ${active
            ? 'bg-white text-indigo-600 shadow-premium'
            : 'text-slate-500 hover:text-slate-700'
            }`}
    >
        {icon}
        <span>{label}</span>
    </button>
);

export default Header;
