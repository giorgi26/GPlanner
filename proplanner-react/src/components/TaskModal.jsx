import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, Tag, Type, AlignLeft, Palette, Repeat, Plus, AlertTriangle } from 'lucide-react';

const TaskModal = ({ isOpen, onClose, onSave, onDelete, editingTask }) => {
    const getTodayStr = () => {
        const d = new Date();
        const offset = d.getTimezoneOffset() * 60000;
        return new Date(d.getTime() - offset).toISOString().split('T')[0];
    };

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        date: getTodayStr(),
        endDate: getTodayStr(),
        startTime: '09:00',
        endTime: '10:00',
        color: 'purple',
        recurrence: 'none',
        tags: []
    });

    const [error, setError] = useState('');

    useEffect(() => {
        setError(''); // Clear error when modal opens/closes or task changes
        if (editingTask) {
            setFormData({
                ...editingTask,
                // Ensure dates are in YYYY-MM-DD format for input[type="date"]
                date: editingTask.date ? editingTask.date.split('T')[0] : '',
                endDate: editingTask.endDate ? editingTask.endDate.split('T')[0] : ''
            });
        } else {
            const now = new Date();
            const currentHours = now.getHours().toString().padStart(2, '0');
            const currentMinutes = now.getMinutes().toString().padStart(2, '0');
            const currentTime = `${currentHours}:${currentMinutes}`;

            const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
            const endHours = oneHourLater.getHours().toString().padStart(2, '0');
            const endMinutes = oneHourLater.getMinutes().toString().padStart(2, '0');
            const endTimeCalc = `${endHours}:${endMinutes}`;

            // Adjust end date if it crosses midnight
            // We need local date string for the input
            const getLocalISODate = (dateObj) => {
                const offset = dateObj.getTimezoneOffset() * 60000;
                return new Date(dateObj.getTime() - offset).toISOString().split('T')[0];
            };

            const todayStr = getLocalISODate(now);
            const endDateStr = getLocalISODate(oneHourLater);

            setFormData({
                title: '',
                description: '',
                date: todayStr,
                endDate: endDateStr,
                startTime: currentTime,
                endTime: endTimeCalc,
                color: 'purple',
                recurrence: 'none',
                category: 'Work',
                tags: []
            });
        }
    }, [editingTask, isOpen]);

    if (!isOpen) return null;

    const validate = () => {
        const start = new Date(`${formData.date}T${formData.startTime}`);
        const end = new Date(`${formData.endDate}T${formData.endTime}`);
        const now = new Date();

        if (start < now) {
            setError('Task cannot start in the past.');
            return false;
        }

        if (end <= start) {
            setError('End time must be after start time.');
            return false;
        }

        setError('');
        return true;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) return;
        onSave(formData);
        onClose();
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError(''); // Clear error on change
    };

    const colors = [
        { name: 'purple', bg: 'bg-purple-100', dot: 'bg-purple-500' },
        { name: 'blue', bg: 'bg-blue-100', dot: 'bg-blue-500' },
        { name: 'green', bg: 'bg-green-100', dot: 'bg-green-500' },
        { name: 'orange', bg: 'bg-orange-100', dot: 'bg-orange-500' },
        { name: 'pink', bg: 'bg-pink-100', dot: 'bg-pink-500' },
    ];

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={onClose} />

            <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-xl relative z-10 overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <div className="bg-indigo-600 p-1.5 rounded-lg">
                            <Plus className="w-4 h-4 text-white" />
                        </div>
                        {editingTask ? 'Edit Task' : 'New Task'}
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors text-slate-400 hover:text-slate-600 shadow-sm border border-transparent hover:border-slate-100">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8">
                    <div className="space-y-6">
                        {/* Title */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Type className="w-3 h-3" />
                                Task Title
                            </label>
                            <input
                                required
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="What's on your mind?"
                                className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 focus:ring-2 ring-indigo-500/20 text-slate-800 font-semibold placeholder:text-slate-400 transition-all shadow-inner"
                            />
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <AlignLeft className="w-3 h-3" />
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Any extra details..."
                                rows="3"
                                className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 focus:ring-2 ring-indigo-500/20 text-slate-700 text-sm placeholder:text-slate-400 transition-all shadow-inner resize-none"
                            />
                        </div>

                        {/* Category */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Tag className="w-3 h-3" />
                                Category
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {[
                                    'Project Phoenix', 'Daily Routines', 'Team Meetings',
                                    'Work', 'Personal', 'Health', 'Finance', 'Learning'
                                ].map(cat => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setFormData(prev => ({ ...prev, category: cat }))}
                                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${formData.category === cat
                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200'
                                            : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
                                            }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Dates & Times */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Calendar className="w-3 h-3" />
                                    Start Date
                                </label>
                                <input
                                    type="date"
                                    required
                                    name="date"
                                    value={formData.date}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border-none rounded-2xl px-5 py-3 focus:ring-2 ring-indigo-500/20 text-slate-700 text-sm transition-all shadow-inner"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Calendar className="w-3 h-3" />
                                    End Date
                                </label>
                                <input
                                    type="date"
                                    name="endDate"
                                    value={formData.endDate}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border-none rounded-2xl px-5 py-3 focus:ring-2 ring-indigo-500/20 text-slate-700 text-sm transition-all shadow-inner"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Clock className="w-3 h-3" />
                                    Start Time
                                </label>
                                <input
                                    type="time"
                                    required
                                    name="startTime"
                                    value={formData.startTime}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border-none rounded-2xl px-5 py-3 focus:ring-2 ring-indigo-500/20 text-slate-700 text-sm transition-all shadow-inner"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Clock className="w-3 h-3" />
                                    End Time
                                </label>
                                <input
                                    type="time"
                                    required
                                    name="endTime"
                                    value={formData.endTime}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border-none rounded-2xl px-5 py-3 focus:ring-2 ring-indigo-500/20 text-slate-700 text-sm transition-all shadow-inner"
                                />
                            </div>
                        </div>

                        {/* Color & Recurrence */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Palette className="w-3 h-3" />
                                    Color Theme
                                </label>
                                <div className="flex gap-2 p-2 bg-slate-50 rounded-2xl shadow-inner">
                                    {colors.map(c => (
                                        <button
                                            key={c.name}
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, color: c.name }))}
                                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${formData.color === c.name ? 'ring-2 ring-indigo-600 ring-offset-2' : 'hover:scale-110'
                                                } ${c.dot}`}
                                        />
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Repeat className="w-3 h-3" />
                                    Recurrence
                                </label>
                                <select
                                    name="recurrence"
                                    value={formData.recurrence}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border-none rounded-2xl px-5 py-3 focus:ring-2 ring-indigo-500/20 text-slate-700 text-sm transition-all shadow-inner"
                                >
                                    <option value="none">None</option>
                                    <option value="daily">Daily</option>
                                    <option value="weekly">Weekly</option>
                                    <option value="monthly">Monthly</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="mt-6 p-4 rounded-xl bg-rose-50 border border-rose-100 flex items-center gap-3 text-rose-600 text-sm font-bold animate-in slide-in-from-top-2">
                            <AlertTriangle className="w-5 h-5 shrink-0" />
                            {error}
                        </div>
                    )}

                    <div className="mt-10 flex gap-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-8 py-4 rounded-2xl bg-slate-100 text-slate-600 font-bold hover:bg-slate-200 transition-colors"
                        >
                            Cancel
                        </button>
                        {editingTask && (
                            <button
                                type="button"
                                onClick={() => {
                                    onDelete(editingTask.id);
                                    onClose();
                                }}
                                className="flex-1 px-8 py-4 rounded-2xl bg-rose-50 text-rose-600 font-bold hover:bg-rose-100 transition-colors"
                            >
                                Delete
                            </button>
                        )}
                        <button
                            type="submit"
                            className="flex-[2] px-8 py-4 rounded-2xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                        >
                            {editingTask ? 'Update Task' : 'Create Task'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TaskModal;
