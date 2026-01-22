import React from 'react';
import { usePlanner } from './hooks/usePlanner';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import CalendarView from './components/CalendarView';
import AnalyticsView from './components/AnalyticsView';
import HistoryView from './components/HistoryView';
import PomodoroWidget from './components/PomodoroWidget';
import TaskModal from './components/TaskModal';

function App() {
    const planner = usePlanner();

    return (
        <div className="flex bg-slate-50 min-h-screen text-slate-800 font-outfit relative">
            {/* Task Management Modal */}
            <TaskModal
                isOpen={planner.isModalOpen}
                editingTask={planner.editingTask}
                onClose={planner.closeTaskModal}
                onDelete={planner.deleteTask}
                onSave={(data) => {
                    if (planner.editingTask) {
                        planner.updateTask(planner.editingTask.id, data);
                    } else {
                        planner.addTask(data);
                    }
                }}
            />
            {/* Full-Stack Status Banner */}
            {planner.error && (
                <div className="fixed top-0 left-0 right-0 z-[100] bg-red-500 text-white py-2 px-4 text-center text-sm font-medium animate-in slide-in-from-top duration-300">
                    {planner.error}
                    <button
                        onClick={() => planner.refresh()}
                        className="ml-4 underline hover:no-underline"
                    >
                        Retry Connection
                    </button>
                </div>
            )}

            {/* Loading Overlay */}
            {planner.isLoading && (
                <div className="fixed inset-0 z-[90] bg-white/80 backdrop-blur-sm flex items-center justify-center">
                    <div className="flex flex-col items-center">
                        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                        <p className="mt-4 text-slate-600 font-medium">Syncing with Backend...</p>
                    </div>
                </div>
            )}

            {/* Sidebar - Fixed Layer */}
            <Sidebar
                currentView={planner.currentView}
                setView={planner.setView}
                tasks={planner.allTasks}
                filters={planner.filters}
                setFilters={planner.setFilters}
            />

            {/* Main Content Area */}
            <div className={`flex-1 flex flex-col min-w-0 overflow-hidden transition-opacity duration-300 ${planner.isLoading ? 'opacity-50' : 'opacity-100'}`}>
                <Header
                    planner={planner}
                />

                <main className="flex-1 overflow-y-auto custom-scrollbar p-6">
                    <div className="max-w-[1600px] mx-auto h-full">
                        {planner.currentView === 'calendar' && <CalendarView planner={planner} />}
                        {planner.currentView === 'analytics' && <AnalyticsView tasks={planner.tasks} />}
                        {planner.currentView === 'history' && <HistoryView tasks={planner.tasks} onEdit={planner.openTaskModal} updateTask={planner.updateTask} />}
                    </div>
                </main>
            </div>

            {/* Floating Widgets */}
            <PomodoroWidget tasks={planner.tasks.filter(t => !t.completed)} />
        </div>
    );
}

export default App;
