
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

  // READ: Get all students
  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Students load failed");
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

  // Form input handle
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // CREATE and UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");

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

  // EDIT student
  const handleEdit = (student) => {
    setForm({
      name: student.name,
      email: student.email,
      course: student.course,
    });

    setEditId(student._id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE student
  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this student?"
      )
    ) {
      return;
    }

    try {
      setError("");

      const response = await fetch(`${API}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Delete failed");
      }

      await fetchStudents();
    } catch (err) {
      setError(err.message);
    }
  };

  // CANCEL edit
  const cancelEdit = () => {
    setEditId(null);

    setForm({
      name: "",
      email: "",
      course: "",
    });
  };

  return (
    <div className="app">

      {/* HEADER AND NAVIGATION */}
      <header className="header">
        <div className="header-content">

          <div className="brand">
            <h1>Student Management</h1>
            <p>Manage your student records easily</p>
          </div>

          <nav className="navbar">
            <a href="#dashboard">Dashboard</a>
            <a href="#students">Students</a>
            <a href="#add-student">Add Student</a>
            <a href="#about">About</a>
          </nav>

          <div className="header-icon">🎓</div>

        </div>
      </header>

      <main className="container">

        {/* DASHBOARD */}
        <section className="stats" id="dashboard">

          <div className="stat-card">
            <span>Total Students</span>
            <h2>{students.length}</h2>
          </div>

          <div className="stat-card">
            <span>Database</span>
            <h2 className="connected">Connected</h2>
          </div>

        </section>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="error">
            {error}
          </div>
        )}

        {/* ADD / UPDATE STUDENT FORM */}
        <section className="form-card" id="add-student">

          <h2>
            {editId
              ? "✏️ Update Student"
              : "➕ Add New Student"}
          </h2>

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
                  placeholder="Enter email"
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

              <button
                type="submit"
                className="btn-primary"
              >
                {editId
                  ? "Update Student"
                  : "Add Student"}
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
        <section className="table-card" id="students">

          <div className="table-heading">
            <h2>Student Records</h2>

            <button
              onClick={fetchStudents}
              className="btn-refresh"
            >
              ↻ Refresh
            </button>
          </div>

          {loading ? (
            <p className="empty">
              Loading students...
            </p>
          ) : students.length === 0 ? (
            <p className="empty">
              No students found.
            </p>
          ) : (

            <div className="table-wrapper">

              <table>

                <thead>
                  <tr>
                    <th>Sr. No.</th>
                    <th>Name</th>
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

                      <td>{student.course}</td>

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
                            onClick={() =>
                              handleDelete(student._id)
                            }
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

        {/* ABOUT SECTION */}
        <section className="about-section" id="about">
          <h2>About Student Management System</h2>

          <p>
            This application is developed using React,
            Express.js and MongoDB.
            It allows users to create, read, update
            and delete student records.
          </p>
        </section>

      </main>

      {/* FOOTER */}
      <footer>
        Student Management System | MongoDB + Express + React
      </footer>

    </div>
  );
}

export default App;
