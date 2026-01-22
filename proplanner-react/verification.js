
const tasks = [
    { id: 1, title: 'Old Task', date: '2023-01-01', startTime: '10:00', endTime: '11:00', completed: false }, // Overdue
    { id: 2, title: 'Future Task', date: '2028-01-01', startTime: '10:00', endTime: '11:00', completed: false }, // Far Future
    // We will generate dynamic tasks below
];

const now = new Date();

// Helper to format date/time
const pad = (n) => n.toString().padStart(2, '0');
const formatDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const formatTime = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

// 1. Task ending in 1 hour (Should be Critical)
const t1 = new Date(now.getTime() + 60 * 60 * 1000);
tasks.push({
    id: 3,
    title: 'Ending in 1h',
    date: formatDate(t1), // simplistic, won't handle midnight crossing well for 'date' field if start was yesterday, but let's assume start=end date for simplicity or correct calc
    endDate: formatDate(t1),
    startTime: formatTime(new Date(now.getTime())),
    endTime: formatTime(t1),
    completed: false
});

// 2. Task ending in 3 hours (Should NOT be Critical)
const t2 = new Date(now.getTime() + 180 * 60 * 1000); // 3 hours
tasks.push({
    id: 4,
    title: 'Ending in 3h',
    date: formatDate(t2),
    endDate: formatDate(t2),
    startTime: formatTime(new Date(now.getTime())),
    endTime: formatTime(t2),
    completed: false
});

// 3. Task ending in 119 mins (Should be Critical)
const t3 = new Date(now.getTime() + 119 * 60 * 1000);
tasks.push({
    id: 5,
    title: 'Ending in 119m',
    date: formatDate(t3),
    endDate: formatDate(t3),
    startTime: formatTime(new Date(now.getTime())),
    endTime: formatTime(t3),
    completed: false
});

console.log('--- Testing Critical Logic ---');
console.log('Current Time:', now.toString());

const criticalTasks = tasks.filter(t => {
    if (t.completed) return false;

    // Logic from CalendarView.jsx
    const endDateStr = t.endDate || t.date;
    const [y, m, d] = endDateStr.split('-').map(Number);
    const [h, min] = t.endTime.split(':').map(Number);
    const taskEnd = new Date(y, m - 1, d, h, min);

    const diffMs = taskEnd - now;
    const diffMins = diffMs / 60000;

    // Critical if overdue or ends within 2 hours (120 mins)
    const isCrit = diffMins <= 120;

    console.log(`Task: ${t.title}, Ends: ${taskEnd.toLocaleTimeString()}, DiffMins: ${diffMins.toFixed(1)}, Critical: ${isCrit}`);

    return isCrit;
});

console.log('\nCritical Tasks Found:');
criticalTasks.forEach(t => console.log(`- ${t.title}`));

// Verification
const expectedIds = [1, 3, 5]; // Old Task (overdue), 1h, 119m
const foundIds = criticalTasks.map(t => t.id);

const missing = expectedIds.filter(id => !foundIds.includes(id));
const extra = foundIds.filter(id => !expectedIds.includes(id));

if (missing.length === 0 && extra.length === 0) {
    console.log('\nSUCCESS: Logic verified.');
} else {
    console.log('\nFAILURE: Mismatch.');
    console.log('Missing IDs:', missing);
    console.log('Extra IDs:', extra);
}
