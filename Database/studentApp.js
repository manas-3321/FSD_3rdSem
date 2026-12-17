const express = require('express');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const app = express();

app.use(express.json());

// Student Schema
const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    roll: {
        type: String,
        required: true,
        trim: true
    },
    branch: {
        type: String,
        required: true,
        trim: true
    }
});

const Student = mongoose.model('Student', studentSchema, 'students');

// Seed students from students.json without duplicating existing roll numbers
async function seedStudents({ forceIfEmpty = false } = {}) {
    const filePath = path.join(__dirname, 'students.json');
    const rawData = fs.readFileSync(filePath, 'utf-8');
    const studentsData = JSON.parse(rawData);

    if (!Array.isArray(studentsData) || studentsData.length === 0) {
        return { insertedCount: 0, message: 'No records found in students.json' };
    }

    const existingCount = await Student.countDocuments();
    if (forceIfEmpty && existingCount > 0) {
        return { insertedCount: 0, message: 'Collection already has student records' };
    }

    const existingStudents = await Student.find({}, { roll: 1, _id: 0 });
    const existingRolls = new Set(existingStudents.map((s) => s.roll));

    const newRecords = studentsData.filter((item) => !existingRolls.has(item.roll));
    if (newRecords.length === 0) {
        return { insertedCount: 0, message: 'All students from students.json are already in MongoDB' };
    }

    const inserted = await Student.insertMany(newRecords, { ordered: false });
    return {
        insertedCount: inserted.length,
        message: `Seeded ${inserted.length} student(s) from students.json`
    };
}

// MongoDB Connection + Initial Seed
mongoose.connect('mongodb://localhost:27017/studentDB')
    .then(async () => {
        console.log('MongoDB connected successfully');
        try {
            const result = await seedStudents({ forceIfEmpty: true });
            console.log(result.message);
        } catch (seedErr) {
            console.log('Seed error:', seedErr.message);
        }
    })
    .catch((err) => console.log('MongoDB error:', err.message));

// POST - Seed students from students.json on demand
app.post('/students/seed', async (req, res) => {
    try {
        const result = await seedStudents({ forceIfEmpty: false });
        res.status(200).json(result);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET - Get all students
app.get('/students', async (req, res) => {
    try {
        const students = await Student.find();
        res.status(200).json(students);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET - Get student by ID
app.get('/students/:id', async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'Invalid student ID' });
        }

        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        res.status(200).json(student);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST - Add new student
app.post('/students', async (req, res) => {
    try {
        const student = await Student.create(req.body);
        res.status(201).json(student);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// PUT - Update student
app.put('/students/:id', async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'Invalid student ID' });
        }

        const student = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        res.status(200).json(student);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE - Delete student
app.delete('/students/:id', async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'Invalid student ID' });
        }

        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        res.status(200).json({
            message: 'Student deleted successfully',
            student
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Start Server
app.listen(5000, () => {
    console.log('Server running on http://localhost:5000');
});