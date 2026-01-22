import { useState, useEffect, useMemo, useCallback } from 'react';

const API_URL = 'http://localhost:5000/api';

export const usePlanner = () => {
    const [tasks, setTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const [currentDate, setCurrentDate] = useState(new Date());
    const [currentView, setView] = useState('calendar'); // 'calendar' | 'history' | 'analytics'
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({ status: 'all', tags: [] });

    // Filtered tasks logic
    const filteredTasks = useMemo(() => {
        return tasks.filter(task => {
            const matchesSearch = !searchTerm ||
                task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (task.description && task.description.toLowerCase().includes(searchTerm.toLowerCase()));

            const matchesStatus = filters.status === 'all' ||
                (filters.status === 'active' && !task.completed) ||
                (filters.status === 'completed' && task.completed) ||
                (filters.status === 'overdue' && !task.completed && new Date(task.date) < new Date().setHours(0, 0, 0, 0));

            const matchesCategory = !filters.category || task.category === filters.category;

            return matchesSearch && matchesStatus && matchesCategory;
        });
    }, [tasks, searchTerm, filters]);

    // Fetch tasks and handle migration
    const fetchTasks = useCallback(async () => {
        try {
            setIsLoading(true);
            const response = await fetch(`${API_URL}/tasks`);
            if (!response.ok) throw new Error('Could not connect to the backend server.');

            let data = await response.json();

            // Migration Logic: If backend is empty, check localStorage
            if (data.length === 0) {
                const saved = localStorage.getItem('proplanner_tasks');
                if (saved) {
                    const localTasks = JSON.parse(saved);
                    if (localTasks.length > 0) {
                        console.log('Migrating local tasks to database...');
                        // Batch migrate (sequentially for simplicity here, would use Promise.all in prod)
                        for (const task of localTasks) {
                            await fetch(`${API_URL}/tasks`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify(task),
                            });
                        }
                        // Refresh data after migration
                        const freshResponse = await fetch(`${API_URL}/tasks`);
                        data = await freshResponse.json();
                    }
                }
            }

            setTasks(data);
            setError(null);
        } catch (err) {
            console.error('Full-Stack Integration Error:', err);
            setError('Running in Offline Mode: ' + err.message);
            // Fallback to localStorage if API fails
            const saved = localStorage.getItem('proplanner_tasks');
            if (saved) setTasks(JSON.parse(saved));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    // Sync localStorage as backup
    useEffect(() => {
        if (tasks.length > 0) {
            localStorage.setItem('proplanner_tasks', JSON.stringify(tasks));
        }
    }, [tasks]);

    const weekDays = useMemo(() => {
        const start = new Date(currentDate);
        const day = start.getDay();
        const diff = start.getDate() - (day === 0 ? 6 : day - 1);
        start.setDate(diff);
        start.setHours(0, 0, 0, 0);

        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date(start);
            d.setDate(start.getDate() + i);
            return d;
        });
    }, [currentDate]);

    const addTask = async (taskData) => {
        const newTask = {
            ...taskData,
            id: Date.now().toString(),
            completed: false,
            createdAt: new Date().toISOString(),
        };

        setTasks(prev => [...prev, newTask]);

        try {
            const response = await fetch(`${API_URL}/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newTask),
            });
            if (!response.ok) throw new Error('Failed to save task');
        } catch (err) {
            console.error('Error saving task:', err);
            setError('Failed to sync: ' + err.message);
        }
    };

    const toggleTask = async (taskId) => {
        const taskToToggle = tasks.find(t => t.id === taskId);
        if (!taskToToggle) return;

        const newCompleted = !taskToToggle.completed;
        const updates = {
            completed: newCompleted,
            completedAt: newCompleted ? new Date().toISOString() : null
        };

        setTasks(prev => prev.map(task =>
            task.id === taskId ? { ...task, ...updates } : task
        ));

        try {
            const response = await fetch(`${API_URL}/tasks/${taskId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });
            if (!response.ok) throw new Error('Failed to update task');
        } catch (err) {
            console.error('Error updating task:', err);
            setError('Failed to sync: ' + err.message);
        }
    };

    const updateTask = async (taskId, updates) => {
        setTasks(prev => prev.map(task =>
            task.id === taskId ? { ...task, ...updates } : task
        ));

        try {
            const response = await fetch(`${API_URL}/tasks/${taskId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });
            if (!response.ok) throw new Error('Failed to update task');
        } catch (err) {
            console.error('Error updating task:', err);
            setError('Failed to sync: ' + err.message);
        }
    };

    const deleteTask = async (taskId) => {
        setTasks(prev => prev.filter(t => t.id !== taskId));

        try {
            const response = await fetch(`${API_URL}/tasks/${taskId}`, {
                method: 'DELETE',
            });
            if (!response.ok) throw new Error('Failed to delete task');
        } catch (err) {
            console.error('Error deleting task:', err);
            setError('Failed to sync: ' + err.message);
        }
    };

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    const openTaskModal = (task = null) => {
        setEditingTask(task);
        setIsModalOpen(true);
    };

    const closeTaskModal = () => {
        setIsModalOpen(false);
        setEditingTask(null);
    };

    const navigateWeek = (direction) => {
        const newDate = new Date(currentDate);
        newDate.setDate(currentDate.getDate() + (direction * 7));
        setCurrentDate(newDate);
    };

    return {
        tasks: filteredTasks, // Return filtered tasks by default
        allTasks: tasks,      // Keep original tasks if needed
        isLoading,
        error,
        currentDate,
        weekDays,
        currentView,
        setView,
        searchTerm,
        setSearchTerm,
        filters,
        setFilters,
        addTask,
        updateTask,
        toggleTask,
        deleteTask,
        navigateWeek,
        refresh: fetchTasks,
        isModalOpen,
        editingTask,
        openTaskModal,
        closeTaskModal
    };
};
