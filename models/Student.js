import mongoose from "mongoose";

// The schema describes what a student document looks like in MongoDB
const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "name is required"],
      trim: true,
      minlength: [2, "name must be at least 2 characters"],
    },
    email: {
      type: String,
      required: [true, "email is required"],
      trim: true,
      lowercase: true,
      unique: true, // no two students can share an email
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "email must be a valid email address"],
    },
    course: {
      type: String,
      required: [true, "course is required"],
      trim: true,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

// The model gives us methods like find(), findById(), create() and save().
// Documents are stored in the "students" collection.
const Student = mongoose.model("Student", studentSchema);

export default Student;
