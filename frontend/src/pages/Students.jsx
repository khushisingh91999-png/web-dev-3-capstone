import React, { useEffect, useState } from "react";
import api from "../services/api";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const fetchStudents = async () => {
    try {
      const response = await api.get("/students");
      setStudents(response.data.data || []);
      setError("");
    } catch (e) {
      setError(
        e.response?.data?.message || "Could not load students."
      );
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await api.post("/students", formData);

      setSuccess(
        response.data.message || "Student created successfully!"
      );

      setFormData({
        name: "",
        email: "",
        password: ""
      });

      setShowForm(false);
      await fetchStudents();

    } catch (e) {
      setError(
        e.response?.data?.message || "Could not create student."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-stack">

      {/* Page Heading */}
      <div className="page-heading">
        <div>
          <span className="eyebrow">DIRECTORY</span>
          <h1>Students</h1>
          <p>Student records available to authorized staff.</p>
        </div>

        <div className="student-heading-actions">
          <span className="count-tag">
            {students.length} students
          </span>

          <button
            className="primary-btn add-student-btn"
            onClick={() => {
              setShowForm(!showForm);
              setError("");
              setSuccess("");
            }}
          >
            {showForm ? "Cancel" : "+ Add Student"}
          </button>
        </div>
      </div>

      {/* Success and Error Messages */}
      {error && <div className="alert error">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      {/* Add Student Form */}
      {showForm && (
        <section className="panel student-form-panel">

          <div className="student-form-heading">
            <span className="eyebrow">NEW REGISTRATION</span>
            <h2>Add New Student</h2>
            <p>
              Enter the student's details to create a new account.
            </p>
          </div>

          <form className="student-form" onSubmit={handleSubmit}>

            <div className="student-form-field">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter student name"
                required
                maxLength={80}
              />
            </div>

            <div className="student-form-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter student email"
                required
              />
            </div>

            <div className="student-form-field">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
                minLength={8}
                required
              />
            </div>

            <div className="student-form-actions">
              <button
                type="submit"
                className="primary-btn"
                disabled={loading}
              >
                {loading ? "Creating..." : "Create Student"}
              </button>

              <button
                type="button"
                className="secondary-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>

          </form>
        </section>
      )}

      {/* Students Table */}
      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>

            <tbody>
              {students.map((s) => (
                <tr key={s._id}>
                  <td>
                    <div className="person-cell">
                      <span className="avatar small">
                        {s.name?.[0]}
                      </span>
                      <strong>{s.name}</strong>
                    </div>
                  </td>

                  <td>{s.email}</td>

                  <td>
                    <span className="role-pill student">
                      student
                    </span>
                  </td>

                  <td>
                    {new Date(s.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!students.length && (
            <div className="empty-state">
              No students registered yet.
            </div>
          )}
        </div>
      </section>

    </div>
  );
}