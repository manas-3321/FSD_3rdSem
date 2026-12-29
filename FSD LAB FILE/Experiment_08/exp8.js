const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/studentsform', (req, res) => {
  res.sendFile(path.join(__dirname, 'form.html'));
});

mongoose
  .connect('mongodb://localhost:27017/studentDB')
  .then(() => {
    console.log('MongoDB connected successfully');
    app.listen(3000, () => {
      console.log('Server running on http://localhost:3000');
    });
  })
  .catch((err) => {
    console.log('MongoDB error:', err.message);
  });

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  roll: {
    type: String,
    required: true,
  },
  branch: {
    type: String,
    required: true,
  },
  age: {
    type: Number,
    required: true,
  },
});

const Student = mongoose.model('Student', studentSchema, 'students');

app.get('/insert', async (req, res) => {
  try {
    await Student.insertMany([
      { name: 'Parth', roll: '101', branch: 'CSE', age: 21 },
      { name: 'Rahul', roll: '102', branch: 'IT', age: 19 },
      { name: 'Aman', roll: '103', branch: 'CSE', age: 22 },
      { name: 'Priya', roll: '104', branch: 'ECE', age: 20 },
      { name: 'Neha', roll: '105', branch: 'CSE', age: 23 },
    ]);
    res.send('5 student records inserted successfully');
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get('/students/older', async (req, res) => {
  try {
    const students = await Student.find({
      age: { $gt: 20 },
    });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/update/:roll', async (req, res) => {
  try {
    const student = await Student.findOneAndUpdate(
      { roll: req.params.roll },
      { $set: { age: req.body.age } },
      { new: true, runValidators: true }
    );
    if (!student) {
      return res.status(404).send('Student not found');
    }
    res.json(student);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.delete('/delete/:roll', async (req, res) => {
  try {
    const student = await Student.findOneAndDelete({
      roll: req.params.roll,
    });
    if (!student) {
      return res.status(404).send('Student not found');
    }
    res.json({
      message: 'Student deleted successfully',
      student,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/students', async (req, res) => {
  try {
    const students = await Student.find();
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
