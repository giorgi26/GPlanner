import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import db from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// GET all tasks
app.get('/api/tasks', (req, res) => {
    db.all('SELECT * FROM tasks ORDER BY createdAt DESC', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        // Parse JSON fields back to objects/arrays
        const safeParse = (str) => {
            try {
                return str ? JSON.parse(str) : [];
            } catch (e) {
                console.warn('Failed to parse JSON field:', str);
                return [];
            }
        };

        const tasks = rows.map(task => ({
            ...task,
            completed: !!task.completed,
            tags: safeParse(task.tags),
            comments: safeParse(task.comments),
            assignedUserIds: safeParse(task.assignedUserIds)
        }));
        res.json(tasks);
    });
});

// POST new task
app.post('/api/tasks', (req, res) => {
    const {
        id, title, description, category, date, endDate,
        startTime, endTime, color, tags, comments,
        createdByUserId, assignedUserIds, recurrence, createdAt
    } = req.body;

    const sql = `INSERT INTO tasks (
        id, title, description, category, date, endDate, 
        startTime, endTime, color, tags, comments, 
        createdByUserId, assignedUserIds, recurrence, createdAt, completed
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`;

    const params = [
        id, title, description, category, date, endDate,
        startTime, endTime, color,
        JSON.stringify(tags || []),
        JSON.stringify(comments || []),
        createdByUserId,
        JSON.stringify(assignedUserIds || []),
        recurrence || 'none',
        createdAt
    ];

    db.run(sql, params, function (err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.status(201).json({ id, message: 'Task created successfully' });
    });
});

// PATCH task (toggle completion or update)
app.patch('/api/tasks/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body;

    // Dynamically build update query
    const fields = Object.keys(updates);
    const setClause = fields.map(field => {
        if (field === 'tags') return `${field} = ?`;
        if (field === 'completed') return `${field} = ?`;
        return `${field} = ?`;
    }).join(', ');

    const params = fields.map(field => {
        if (field === 'tags') return JSON.stringify(updates[field]);
        if (field === 'completed') return updates[field] ? 1 : 0;
        return updates[field];
    });
    params.push(id);

    const sql = `UPDATE tasks SET ${setClause} WHERE id = ?`;

    db.run(sql, params, function (err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Task updated successfully' });
    });
});

// DELETE task
app.delete('/api/tasks/:id', (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM tasks WHERE id = ?', id, function (err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Task deleted successfully' });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
