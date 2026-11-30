
import { useEffect, useState } from "react";
import "./App.css";

const API = "/api/students";

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    course: "",
  });

  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // READ ALL STUDENTS
  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Unable to load students");
      }

      const data = await response.json();
      setStudents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // INPUT CHANGE
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // CREATE AND UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setSuccess("");

      const url = editId ? `${API}/${editId}` : API;
      const method = editId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
          data.errors?.join(", ") ||
          "Operation failed"
        );
      }

      setSuccess(
        editId
          ? "Student updated successfully!"
          : "Student added successfully!"
      );

      setForm({
        name: "",
        email: "",
        course: "",
      });

      setEditId(null);

      await fetchStudents();
    } catch (err) {
      setError(err.message);
    }
  };

  // EDIT STUDENT
  const handleEdit = (student) => {
    setForm({
      name: student.name,
      email: student.email,
      course: student.course,
    });

    setEditId(student._id);
    setSuccess("");
    setError("");

    document.getElementById("add-student")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  // DELETE STUDENT
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(`${API}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Delete failed");
      }

      setSuccess("Student deleted successfully!");
      await fetchStudents();
    } catch (err) {
      setError(err.message);
    }
  };

  // CANCEL EDIT
  const cancelEdit = () => {
    setEditId(null);
    setForm({
      name: "",
      email: "",
      course: "",
    });
    setError("");
    setSuccess("");
  };

  return (
    <div className="app">

      {/* NAVIGATION */}
      <header className="header">
        <a href="#dashboard" className="brand">
          <div className="logo">🎓</div>

          <div>
            <h1>Student Manager</h1>
            <p>Management System</p>
          </div>
        </a>

        <nav className="navbar">
          <a href="#dashboard">Dashboard</a>
          <a href="#students">Students</a>
          <a href="#add-student">Add Student</a>
          <a href="#about">About</a>
        </nav>
      </header>

      <main className="container">

        {/* DASHBOARD */}
        <section id="dashboard" className="welcome">
          <div>
            <h2>Welcome to Dashboard 👋</h2>
            <p>Manage your student records easily.</p>
          </div>
          <div className="welcome-icon">📚</div>
        </section>

        {/* STATISTICS */}
        <section className="stats">

          <div className="stat-card">
            <div className="stat-icon blue">👨‍🎓</div>
            <div>
              <span>Total Students</span>
              <h2>{students.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">🗄️</div>
            <div>
              <span>Database</span>
              <h2 className="connected">MongoDB</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">⚙️</div>
            <div>
              <span>Operations</span>
              <h2>CRUD</h2>
            </div>
          </div>

        </section>

        {/* ALERT MESSAGES */}
        {error && (
          <div className="alert error">
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div className="alert success">
            ✅ {success}
          </div>
        )}

        {/* ADD / UPDATE FORM */}
        <section id="add-student" className="card form-card">

          <div className="section-heading">
            <div>
              <h2>
                {editId ? "✏️ Update Student" : "➕ Add New Student"}
              </h2>
              <p>Enter student details below</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="form-grid">

              <div className="form-group">
                <label>Student Name</label>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter student name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>

                <input
                  type="email"
                  name="email"
                  placeholder="Enter email address"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Course</label>

                <input
                  type="text"
                  name="course"
                  placeholder="Enter course"
                  value={form.course}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>

            <div className="form-actions">

              <button type="submit" className="btn-primary">
                {editId ? "Update Student" : "Add Student"}
              </button>

              {editId && (
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              )}

            </div>
          </form>
        </section>

        {/* STUDENT RECORDS */}
        <section id="students" className="card table-card">

          <div className="section-heading table-heading">
            <div>
              <h2>📋 Student Records</h2>
              <p>View and manage all students</p>
            </div>

            <button
              className="btn-refresh"
              onClick={fetchStudents}
            >
              ↻ Refresh
            </button>
          </div>

          {loading ? (
            <p className="empty">Loading students...</p>
          ) : students.length === 0 ? (
            <p className="empty">No students found.</p>
          ) : (

            <div className="table-wrapper">
              <table>

                <thead>
                  <tr>
                    <th>Sr. No.</th>
                    <th>Student Name</th>
                    <th>Email</th>
                    <th>Course</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student, index) => (

                    <tr key={student._id}>

                      <td>{index + 1}</td>

                      <td className="student-name">
                        {student.name}
                      </td>

                      <td>{student.email}</td>

                      <td>
                        <span className="course-badge">
                          {student.course}
                        </span>
                      </td>

                      <td>
                        <div className="actions">

                          <button
                            className="btn-edit"
                            onClick={() => handleEdit(student)}
                          >
                            Edit
                          </button>

                          <button
                            className="btn-delete"
                            onClick={() => handleDelete(student._id)}
                          >
                            Delete
                          </button>

                        </div>
                      </td>

                    </tr>

                  ))}
                </tbody>

              </table>
            </div>

          )}

        </section>

        {/* ABOUT */}
        <section id="about" className="card about-card">
          <h2>ℹ️ About This Project</h2>

          <p>
            Student Management System is developed using
            React, CSS, Express.js and MongoDB.
            This application allows users to create, read,
            update and delete student records.
          </p>

          <div className="technology-list">
            <span>React</span>
            <span>CSS</span>
            <span>Express.js</span>
            <span>MongoDB</span>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="footer">
        <p>
          © 2026 Student Management System | MongoDB + Express + React
        </p>
      </footer>

    </div>
  );
}

export default App;
