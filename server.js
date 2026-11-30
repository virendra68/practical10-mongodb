import "dotenv/config"; // loads variables from .env into process.env
import express from "express";
import mongoose from "mongoose";
import Student from "./models/Student.js";

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

app.use(express.json());
app.use(express.static("public"));

// ---------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------

// Turns Mongoose errors into the right status code and message.
// Returns true if it handled the error.
function handleDbError(err, res) {
  // Schema rules failed (required, match, minlength...)
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    res.status(400).json({ errors });
    return true;
  }
  // Duplicate value on a unique field (email)
  if (err.code === 11000) {
    res.status(409).json({ error: "A student with that email already exists" });
    return true;
  }
  return false;
}

// Rejects ids that are not a valid MongoDB ObjectId (24 hex characters)
function checkId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: `"${req.params.id}" is not a valid id` });
  }
  next();
}

// Wraps async route handlers so errors go to the error handler below
const asyncHandler = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// ---------------------------------------------------------------
// Routes
// ---------------------------------------------------------------

app.get("/", (req, res) => {
  res.json({
    message: "Students CRUD API (MongoDB)",
    database: mongoose.connection.name,
    endpoints: {
      "GET /api/students": "Get all students",
      "GET /api/students/:id": "Get one student",
      "POST /api/students": "Add a student",
      "PUT /api/students/:id": "Update a student",
      "DELETE /api/students/:id": "Delete a student",
    },
  });
});

// 1. READ ALL – GET /api/students
app.get(
  "/api/students",
  asyncHandler(async (req, res) => {
    const students = await Student.find().sort({ createdAt: 1 });
    res.status(200).json(students);
  })
);

// 2. READ ONE – GET /api/students/:id
app.get(
  "/api/students/:id",
  checkId,
  asyncHandler(async (req, res) => {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ error: `Student with id ${req.params.id} not found` });
    }
    res.status(200).json(student);
  })
);

// 3. CREATE – POST /api/students
app.post(
  "/api/students",
  asyncHandler(async (req, res) => {
    const { name, email, course } = req.body || {};
    // create() validates against the schema, then saves to MongoDB
    const student = await Student.create({ name, email, course });
    res.status(201).json(student);
  })
);

// 4. UPDATE – PUT /api/students/:id
app.put(
  "/api/students/:id",
  checkId,
  asyncHandler(async (req, res) => {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ error: `Student with id ${req.params.id} not found` });
    }

    // PUT replaces all fields; save() runs the schema validation again
    const { name, email, course } = req.body || {};
    student.name = name;
    student.email = email;
    student.course = course;
    await student.save();

    res.status(200).json(student);
  })
);

// 5. DELETE – DELETE /api/students/:id
app.delete(
  "/api/students/:id",
  checkId,
  asyncHandler(async (req, res) => {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ error: `Student with id ${req.params.id} not found` });
    }
    res.status(200).json({ message: "Student deleted", student });
  })
);

// ---------------------------------------------------------------
// Fallbacks
// ---------------------------------------------------------------

app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body is not valid JSON" });
  }
  if (handleDbError(err, res)) return;
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

// ---------------------------------------------------------------
// Connect to MongoDB first, then start the server
// ---------------------------------------------------------------

async function start() {
  if (!MONGODB_URI) {
    console.error("MONGODB_URI is missing. Create a .env file (see .env.example).");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log(`Connected to MongoDB (database: ${mongoose.connection.name})`);
  } catch (err) {
    console.error("Could not connect to MongoDB:", err.message);
    console.error("Is MongoDB running, and is MONGODB_URI in .env correct?");
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

start();
