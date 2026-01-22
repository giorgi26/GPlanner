import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, ChevronUp, ChevronDown, List } from 'lucide-react';

const PomodoroWidget = ({ tasks }) => {
    const [isOpen, setIsOpen] = useState(true);
    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [isRunning, setIsRunning] = useState(false);
    const [mode, setMode] = useState('work'); // 'work' | 'break'

    useEffect(() => {
        let interval;
        if (isRunning && timeLeft > 0) {
            interval = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
        } else if (timeLeft === 0) {
            setIsRunning(false);
            handleComplete();
        }
        return () => clearInterval(interval);
    }, [isRunning, timeLeft]);

    const handleComplete = () => {
        // Basic logic to switch modes
        if (mode === 'work') {
            setMode('break');
            setTimeLeft(5 * 60);
        } else {
            setMode('work');
            setTimeLeft(25 * 60);
        }
        alert(`${mode === 'work' ? 'Work session' : 'Break'} complete!`);
    };

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const [selectedTaskId, setSelectedTaskId] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const selectedTask = tasks.find(t => t.id === selectedTaskId);

    return (
        <div className={`fixed bottom-8 right-8 z-50 transition-all duration-500 transform ${isOpen ? 'translate-y-0 opacity-100' : 'translate-y-0 opacity-100'}`}>
            <div className={`bg-white rounded-[40px] shadow-2xl border border-slate-100 transition-all duration-500 overflow-hidden flex flex-col items-center ${isOpen ? 'w-80 p-8' : 'w-24 p-4'}`}>
                {/* Close/Open Toggle Button */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className={`absolute p-2 hover:bg-slate-50 rounded-full transition-all duration-500 text-slate-400 z-20 ${isOpen ? 'top-6 right-6' : 'top-2 right-1/2 translate-x-1/2'}`}
                >
                    {isOpen ? <ChevronDown /> : <ChevronUp className="text-indigo-600" />}
                </button>

                {isOpen ? (
                    <div className="w-full">
                        <div className="flex items-center gap-3 mb-6">
                            <div className={`w-3 h-3 rounded-full animate-pulse ${mode === 'work' ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                            <span className="font-bold text-slate-800 capitalize tracking-tight">{mode} Mode</span>
                        </div>

                        <div className="text-6xl font-black text-slate-900 tracking-tighter mb-8 text-center select-none font-mono">
                            {formatTime(timeLeft)}
                        </div>

                        <div className="flex items-center justify-center gap-4 mb-8">
                            <button
                                onClick={() => setIsRunning(!isRunning)}
                                className={`w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-xl ${isRunning
                                    ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
                                    }`}
                            >
                                {isRunning ? <Pause fill="currentColor" /> : <Play fill="currentColor" className="ml-1" />}
                            </button>
                            <button
                                onClick={() => { setIsRunning(false); setTimeLeft(25 * 60); }}
                                className="w-12 h-12 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-slate-100 transition-colors"
                            >
                                <RotateCcw className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Custom Task Selector */}
                        <div className="relative">
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 px-1">
                                <List className="w-3 h-3" />
                                Linked Task
                            </div>
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-between hover:bg-slate-100 transition-all group"
                            >
                                <span className={`text-sm font-semibold truncate ${selectedTask ? 'text-slate-800' : 'text-slate-400'}`}>
                                    {selectedTask ? selectedTask.title : 'Select a task...'}
                                </span>
                                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {isDropdownOpen && (
                                <>
                                    <div
                                        className="fixed inset-0 z-30"
                                        onClick={() => setIsDropdownOpen(false)}
                                    />
                                    <div className="absolute bottom-full mb-2 left-0 right-0 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-40 animate-in fade-in slide-in-from-bottom-2 duration-200">
                                        <div className="max-h-48 overflow-y-auto custom-scrollbar">
                                            <button
                                                onClick={() => { setSelectedTaskId(''); setIsDropdownOpen(false); }}
                                                className="w-full p-3 text-left text-xs font-bold text-slate-400 hover:bg-slate-50 transition-colors border-b border-slate-50 uppercase tracking-wider"
                                            >
                                                No task linked
                                            </button>
                                            {tasks.length > 0 ? (
                                                tasks.map(t => (
                                                    <button
                                                        key={t.id}
                                                        onClick={() => { setSelectedTaskId(t.id); setIsDropdownOpen(false); }}
                                                        className={`w-full p-4 text-left text-sm font-semibold transition-colors flex items-center justify-between ${selectedTaskId === t.id ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-50'}`}
                                                    >
                                                        <span className="truncate">{t.title}</span>
                                                        {selectedTaskId === t.id && <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />}
                                                    </button>
                                                ))
                                            ) : (
                                                <div className="p-4 text-sm text-slate-400 text-center italic">No active tasks</div>
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="mt-8 flex flex-col items-center gap-2">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm shadow-inner transition-colors ${mode === 'work' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                            {Math.floor(timeLeft / 60)}
                        </div>
                        <div className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'animate-pulse' : ''} ${mode === 'work' ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                    </div>
                )}
            </div>
        </div>
    );
};

export default PomodoroWidget;
