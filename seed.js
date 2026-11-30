// Optional: fills the database with 3 sample students.
// Run with:  npm run seed
// WARNING: this deletes all existing students first.
import "dotenv/config";
import mongoose from "mongoose";
import Student from "./models/Student.js";

const sampleStudents = [
  { name: "Aarav Sharma", email: "aarav@example.com", course: "BCA" },
  { name: "Diya Patel", email: "diya@example.com", course: "BSc IT" },
  { name: "Rohan Mehta", email: "rohan@example.com", course: "BCA" },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    await Student.deleteMany({});
    const created = await Student.insertMany(sampleStudents);
    console.log(`Added ${created.length} students:`);
    created.forEach((s) => console.log(`  ${s._id}  ${s.name}`));
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
