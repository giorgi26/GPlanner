import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Clock, Activity } from 'lucide-react';

const UpdatePanel = ({ task, onClose, onUpdate }) => {
    const [comment, setComment] = useState('');
    const scrollRef = useRef(null);

    // Auto-scroll to bottom when new comments are added
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [task.comments]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!comment.trim()) return;

        const newComment = {
            id: Date.now().toString(),
            text: comment,
            timestamp: new Date().toISOString(),
            // In a real app, we'd add user info here
        };

        const updatedComments = [...(task.comments || []), newComment];
        onUpdate(task.id, { comments: updatedComments });
        setComment('');
    };

    const formatTime = (isoString) => {
        const date = new Date(isoString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const formatDate = (isoString) => {
        const date = new Date(isoString);
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    return (
        <div className="fixed inset-y-0 right-0 w-96 bg-white/90 backdrop-blur-xl shadow-2xl border-l border-zinc-200 z-[60] flex flex-col transform transition-transform duration-300 ease-out slide-in-from-right">
            {/* Header */}
            <div className="p-6 border-b border-zinc-100 flex items-start justify-between bg-white/50">
                <div>
                    <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-2">
                        <Activity className="w-4 h-4" />
                        Task Updates
                    </h2>
                    <h3 className="text-xl font-bold text-zinc-800 line-clamp-1">{task.title}</h3>
                </div>
                <button
                    onClick={onClose}
                    className="p-2 hover:bg-zinc-100 rounded-full transition-colors text-zinc-400 hover:text-zinc-600"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Updates List */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-6 space-y-6 bg-zinc-50/30"
            >
                {(!task.comments || task.comments.length === 0) ? (
                    <div className="flex flex-col items-center justify-center h-full text-zinc-400 space-y-2 opacity-60">
                        <Activity className="w-12 h-12 mb-2 stroke-1" />
                        <p>No updates yet.</p>
                        <p className="text-xs">Log your progress to track this task.</p>
                    </div>
                ) : (
                    task.comments.map((msg) => (
                        <div key={msg.id} className="group relative pl-4 border-l-2 border-zinc-200 last:border-indigo-500 last:border-l-2">
                            <div className={`absolute -left-[5px] top-0 w-2 h-2 rounded-full ${msg === task.comments[task.comments.length - 1] ? 'bg-indigo-500 ring-4 ring-indigo-50' : 'bg-zinc-300'}`} />

                            <div className="mb-1 flex items-baseline justify-between">
                                <span className="text-xs font-medium text-zinc-500">{formatDate(msg.timestamp)}</span>
                                <span className="text-[10px] uppercase tracking-wider text-zinc-400 flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {formatTime(msg.timestamp)}
                                </span>
                            </div>

                            <div className="text-sm text-zinc-700 leading-relaxed bg-white p-3 rounded-lg border border-zinc-100 shadow-sm">
                                {msg.text}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-zinc-100">
                <form onSubmit={handleSubmit} className="relative">
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Log your progress..."
                        className="w-full p-4 pr-12 bg-zinc-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500/20 text-sm min-h-[100px] resize-none placeholder-zinc-400 transition-all font-medium text-zinc-700 hover:bg-zinc-100 focus:bg-white"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit(e);
                            }
                        }}
                    />
                    <button
                        type="submit"
                        disabled={!comment.trim()}
                        className="absolute bottom-3 right-3 p-2 bg-indigo-600 text-white rounded-lg shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                    <div className="absolute bottom-3 right-14 text-xs text-zinc-300 pointer-events-none">
                        Press Enter
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UpdatePanel;
