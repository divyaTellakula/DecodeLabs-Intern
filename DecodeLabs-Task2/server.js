/**
 * server.js
 * Student API – Node.js + Express
 * DecodeLabs · Full Stack Internship · Batch 2026
 *
 * Routes
 *   GET  /students      → 200  Return all students
 *   GET  /students/:id  → 200 | 404  Return one student
 *   POST /students      → 201 | 400  Create a student
 *
 * Validation
 *   • name   – required, string, 2–100 chars, letters/spaces only
 *   • course – required, string, 2–150 chars
 */

'use strict';

const express = require('express');
const fs      = require('fs');
const path    = require('path');

/* ── APP SETUP ──────────────────────────────────── */
const app  = express();
const PORT = process.env.PORT || 3000;

/* ── DATA FILE PATH ─────────────────────────────── */
const DATA_FILE = path.join(__dirname, 'data.json');

/* ── MIDDLEWARE ─────────────────────────────────── */
// Parse incoming JSON bodies
app.use(express.json());

// Request logger
app.use((req, _res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

/* ── HELPERS ────────────────────────────────────── */

/**
 * Read students from data.json.
 * Returns an array (empty array on any read error).
 * @returns {Array}
 */
function readStudents() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.students) ? parsed.students : [];
  } catch (err) {
    console.error('Error reading data file:', err.message);
    return [];
  }
}

/**
 * Write students array back to data.json.
 * @param {Array} students
 * @returns {boolean} true on success
 */
function writeStudents(students) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ students }, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Error writing data file:', err.message);
    return false;
  }
}

/**
 * Generate the next auto-increment ID.
 * @param {Array} students
 * @returns {number}
 */
function nextId(students) {
  if (students.length === 0) return 1;
  return Math.max(...students.map(s => s.id)) + 1;
}

/**
 * Validate the request body for creating a student.
 * Returns an array of error strings (empty = valid).
 * @param {object} body
 * @returns {string[]}
 */
function validateStudentBody(body) {
  const errors = [];

  // ── name ──
  if (body.name === undefined || body.name === null) {
    errors.push('"name" is required.');
  } else if (typeof body.name !== 'string') {
    errors.push('"name" must be a string.');
  } else {
    const name = body.name.trim();
    if (name.length < 2) {
      errors.push('"name" must be at least 2 characters.');
    } else if (name.length > 100) {
      errors.push('"name" must not exceed 100 characters.');
    } else if (!/^[a-zA-Z\s'-]+$/.test(name)) {
      errors.push('"name" may only contain letters, spaces, hyphens, and apostrophes.');
    }
  }

  // ── course ──
  if (body.course === undefined || body.course === null) {
    errors.push('"course" is required.');
  } else if (typeof body.course !== 'string') {
    errors.push('"course" must be a string.');
  } else {
    const course = body.course.trim();
    if (course.length < 2) {
      errors.push('"course" must be at least 2 characters.');
    } else if (course.length > 150) {
      errors.push('"course" must not exceed 150 characters.');
    }
  }

  return errors;
}

/* ── ROUTES ─────────────────────────────────────── */

// ── Health check ──────────────────────────────────
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Student API is running.',
    version: '1.0.0',
    endpoints: {
      'GET  /students':     'Return all students',
      'GET  /students/:id': 'Return a student by ID',
      'POST /students':     'Create a new student',
    },
  });
});

// ── GET /students ──────────────────────────────────
/**
 * Return all students.
 * Supports optional ?course= query filter.
 *
 * 200 OK – always (even when the list is empty)
 */
app.get('/students', (req, res) => {
  let students = readStudents();

  // Optional filter: GET /students?course=Full+Stack+Development
  const { course } = req.query;
  if (course) {
    const filter = course.toLowerCase();
    students = students.filter(s =>
      s.course.toLowerCase().includes(filter)
    );
  }

  return res.status(200).json({
    success: true,
    count:   students.length,
    data:    students,
  });
});

// ── GET /students/:id ──────────────────────────────
/**
 * Return a single student by numeric ID.
 *
 * 200 OK       – student found
 * 400 Bad Req  – id is not a valid integer
 * 404 Not Found – student does not exist
 */
app.get('/students/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);

  if (isNaN(id) || id < 1) {
    return res.status(400).json({
      success: false,
      error:   'Invalid ID. ID must be a positive integer.',
    });
  }

  const students = readStudents();
  const student  = students.find(s => s.id === id);

  if (!student) {
    return res.status(404).json({
      success: false,
      error:   `Student with ID ${id} not found.`,
    });
  }

  return res.status(200).json({
    success: true,
    data:    student,
  });
});

// ── POST /students ─────────────────────────────────
/**
 * Create a new student.
 *
 * Body (JSON):
 *   { "name": "Divya", "course": "Full Stack Development" }
 *
 * 201 Created  – student created successfully
 * 400 Bad Req  – validation failed (missing / invalid fields)
 * 500 Server   – could not persist data
 */
app.post('/students', (req, res) => {
  const body = req.body;

  // Guard: body must be an object (not array, not null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({
      success: false,
      error:   'Request body must be a JSON object.',
    });
  }

  // Validate fields
  const errors = validateStudentBody(body);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error:   'Validation failed.',
      details: errors,
    });
  }

  // Build new student record
  const students = readStudents();
  const newStudent = {
    id:         nextId(students),
    name:       body.name.trim(),
    course:     body.course.trim(),
    enrolledAt: new Date().toISOString(),
  };

  students.push(newStudent);

  // Persist
  const saved = writeStudents(students);
  if (!saved) {
    return res.status(500).json({
      success: false,
      error:   'Could not save student. Please try again.',
    });
  }

  return res.status(201).json({
    success: true,
    message: 'Student created successfully.',
    data:    newStudent,
  });
});

/* ── 404 HANDLER ────────────────────────────────── */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error:   `Cannot ${req.method} ${req.path}. Route not found.`,
  });
});

/* ── GLOBAL ERROR HANDLER ───────────────────────── */
// Catches JSON parse errors and any unhandled throws
app.use((err, req, res, _next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error:   'Invalid JSON in request body.',
    });
  }
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error:   'An internal server error occurred.',
  });
});

/* ── START SERVER ───────────────────────────────── */
app.listen(PORT, () => {
  console.log('─────────────────────────────────────────');
  console.log(`  Student API · DecodeLabs Batch 2026`);
  console.log(`  Server running at http://localhost:${PORT}`);
  console.log('─────────────────────────────────────────');
  console.log('  Endpoints:');
  console.log(`  GET  http://localhost:${PORT}/students`);
  console.log(`  GET  http://localhost:${PORT}/students/:id`);
  console.log(`  POST http://localhost:${PORT}/students`);
  console.log('─────────────────────────────────────────');
});

module.exports = app; // Export for testing
