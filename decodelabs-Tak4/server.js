const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const FILE = "students.json";

// Read Data
function readStudents() {
    return JSON.parse(fs.readFileSync(FILE));
}

// Write Data
function writeStudents(data) {
    fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

// GET Students
app.get("/api/students", (req, res) => {
    try {
        const students = readStudents();
        res.json(students);
    } catch (err) {
        res.status(500).json({ message: "Error reading data" });
    }
});

// ADD Student
app.post("/api/students", (req, res) => {

    const students = readStudents();

    const newStudent = {
        id: Date.now(),
        name: req.body.name,
        age: req.body.age,
        course: req.body.course
    };

    students.push(newStudent);

    writeStudents(students);

    res.status(201).json(newStudent);

});

// UPDATE Student
app.put("/api/students/:id", (req, res) => {

    const id = Number(req.params.id);

    let students = readStudents();

    students = students.map(student => {

        if (student.id === id) {
            return {
                ...student,
                name: req.body.name,
                age: req.body.age,
                course: req.body.course
            };
        }

        return student;

    });

    writeStudents(students);

    res.json({ message: "Student Updated" });

});

// DELETE Student
app.delete("/api/students/:id", (req, res) => {

    const id = Number(req.params.id);

    let students = readStudents();

    students = students.filter(student => student.id !== id);

    writeStudents(students);

    res.json({ message: "Student Deleted" });

});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});