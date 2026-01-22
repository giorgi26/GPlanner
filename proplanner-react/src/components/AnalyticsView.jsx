import React from 'react';
import { TrendingUp, Target, Zap, Activity } from 'lucide-react';

const AnalyticsView = ({ tasks }) => {
    const completed = tasks.filter(t => t.completed).length;
    const total = tasks.length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const categories = tasks.reduce((acc, task) => {
        const cat = task.category || 'General';
        acc[cat] = (acc[cat] || 0) + 1;
        return acc;
    }, {});

    const sortedCategories = Object.entries(categories)
        .map(([label, count]) => ({ label, count, percent: Math.round((count / (total || 1)) * 100) }))
        .sort((a, b) => b.count - a.count);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Productivity Insights</h2>
                <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
                    <button className="px-4 py-2 text-xs font-bold bg-indigo-50 text-indigo-600 rounded-xl">Global View</button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    icon={<TrendingUp className="text-emerald-500" />}
                    label="Focus Score"
                    value={`${rate}%`}
                    trend="+12%"
                    color="emerald"
                />
                <StatCard
                    icon={<Target className="text-indigo-500" />}
                    label="Tasks Done"
                    value={completed}
                    trend="on track"
                    color="indigo"
                />
                <StatCard
                    icon={<Zap className="text-amber-500" />}
                    label="Active Projects"
                    value={Object.keys(categories).length}
                    trend="diversity"
                    color="amber"
                />
                <StatCard
                    icon={<Activity className="text-rose-500" />}
                    label="Efficiency"
                    value={rate > 80 ? 'High' : (rate > 50 ? 'Medium' : 'Low')}
                    trend="health"
                    color="rose"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-[40px] shadow-premium border border-slate-200">
                    <h3 className="text-xl font-bold mb-8">Daily Achievement</h3>
                    <div className="h-64 flex items-end justify-between gap-4">
                        {[30, 45, 25, 60, 40, 30, 20].map((h, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-3 group">
                                <div className="w-full bg-slate-50 rounded-2xl relative overflow-hidden h-full flex items-end">
                                    <div
                                        className="w-full bg-indigo-500 rounded-2xl transition-all duration-1000 group-hover:bg-indigo-600"
                                        style={{ height: `${h}%` }}
                                    />
                                </div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-8 rounded-[40px] shadow-premium border border-slate-200">
                    <h3 className="text-xl font-bold mb-8">Category Distribution</h3>
                    <div className="space-y-6">
                        {sortedCategories.length === 0 ? (
                            <p className="text-slate-400 text-sm italic py-10 text-center">No categories tracked yet.</p>
                        ) : (
                            sortedCategories.map((cat, i) => (
                                <CategoryUsage
                                    key={cat.label}
                                    label={cat.label}
                                    percent={cat.percent}
                                    color={['bg-indigo-500', 'bg-emerald-500', 'bg-rose-500', 'bg-amber-500', 'bg-blue-500'][i % 5]}
                                />
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ icon, label, value, trend, color }) => (
    <div className="bg-white p-6 rounded-[32px] shadow-premium border border-slate-200 hover:scale-[1.05] transition-transform duration-500 cursor-default">
        <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-2xl bg-${color}-500 bg-opacity-10`}>
                {icon}
            </div>
            <span className={`text-[10px] font-bold px-2 py-1 rounded-lg bg-slate-50 text-slate-500`}>
                {trend}
            </span>
        </div>
        <div className="text-sm font-bold text-slate-400 mb-1">{label}</div>
        <div className="text-3xl font-black text-slate-900">{value}</div>
    </div>
);

const CategoryUsage = ({ label, percent, color }) => (
    <div className="space-y-2">
        <div className="flex items-center justify-between text-sm font-bold">
            <span className="text-slate-700">{label}</span>
            <span className="text-slate-400">{percent}%</span>
        </div>
        <div className="h-3 bg-slate-50 rounded-full overflow-hidden">
            <div
                className={`h-full ${color} rounded-full transition-all duration-1000`}
                style={{ width: `${percent}%` }}
            />
        </div>
    </div>
);

export default AnalyticsView;
