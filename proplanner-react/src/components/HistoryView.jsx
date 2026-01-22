import React, { useState } from 'react';
import { CheckCircle2, Calendar } from 'lucide-react';
import UpdatePanel from './UpdatePanel';

const HistoryView = ({ tasks, onEdit, updateTask }) => {
    const [selectedUpdateTask, setSelectedUpdateTask] = useState(null);

    const completedTasks = tasks
        .filter(t => t.completed)
        .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex items-center justify-between mb-10">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Completion Log</h2>
                    <p className="text-slate-500 font-medium font-outfit">A detailed look at your achievements.</p>
                </div>
                <div className="bg-emerald-50 text-emerald-600 px-6 py-3 rounded-2xl font-bold flex items-center gap-3 border border-emerald-100 shadow-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>{completedTasks.length} Milestones Reached</span>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {completedTasks.length === 0 ? (
                    <div className="bg-white rounded-[40px] p-20 text-center border-2 border-dashed border-slate-100">
                        <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Calendar className="w-8 h-8 text-slate-300" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">No completed tasks yet</h3>
                        <p className="text-slate-500">Your achievements will appear here as you tick them off.</p>
                    </div>
                ) : (
                    completedTasks.map(task => (
                        <div
                            key={task.id}
                            className="bg-white p-6 rounded-[32px] shadow-premium border border-slate-200 flex items-center justify-between transition-all hover:border-emerald-200 group"
                        >
                            <div className="flex items-center gap-6">
                                <div className="bg-emerald-50 p-4 rounded-2xl transition-colors group-hover:bg-emerald-100">
                                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                                </div>
                                <div>
                                    <h4 className="text-lg font-bold text-slate-900 mb-1">{task.title}</h4>
                                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
                                        <span className="flex items-center gap-1.5">
                                            <Calendar className="w-3.5 h-3.5" />
                                            Completed {new Date(task.completedAt).toLocaleDateString()}
                                        </span>
                                        <span className={`px-2 py-0.5 rounded-md ${task.color === 'rose' ? 'bg-rose-50 text-rose-500' : 'bg-slate-50 text-slate-500'
                                            }`}>
                                            {task.category || 'General'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => setSelectedUpdateTask(task)}
                                className="text-slate-400 hover:text-slate-600 font-bold text-sm px-6 py-2 rounded-xl hover:bg-slate-50 transition-colors"
                            >
                                View Details
                            </button>
                        </div>
                    ))
                )}
            </div>

            {selectedUpdateTask && (
                <UpdatePanel
                    task={selectedUpdateTask}
                    onClose={() => setSelectedUpdateTask(null)}
                    onUpdate={(taskId, updates) => {
                        updateTask(taskId, updates);
                        // Update local state
                        setSelectedUpdateTask(prev => ({ ...prev, ...updates }));
                    }}
                />
            )}
        </div>
    );
};

export default HistoryView;
