import React from 'react';
import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [courses, setCourses] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const courseRes = await api.get("/courses");
        setCourses(courseRes.data.data || []);
        if (user.role === "admin") {
          const res = await api.get("/admin/dashboard"); setStats(res.data.data);
        } else if (user.role === "student") {
          const res = await api.get("/attendance/my"); setAttendance(res.data.data || []);
        } else {
          const [s, a] = await Promise.all([api.get("/students"), api.get("/attendance")]);
          setStats({ students: s.data.count, attendance: a.data.count });
        }
      } catch (err) { setError(err.response?.data?.message || "Unable to load dashboard data."); }
    };
    load();
  }, [user.role]);

  const present = attendance.filter(a => a.status === "present").length;
  const rate = attendance.length ? Math.round(present / attendance.length * 100) : 0;

  return <div className="page-stack">
    <div className="page-heading"><div><span className="eyebrow">OVERVIEW</span><h1>Your campus at a glance</h1><p>Here is what is happening in your workspace.</p></div><span className="date-chip">{new Date().toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}</span></div>
    {error && <div className="alert error">{error}</div>}
    {user.role === "admin" && stats && <div className="stats-grid">
      <StatCard label="Students" value={stats.students} note="Registered learners" icon="♙"/>
      <StatCard label="Teachers" value={stats.teachers} note="Teaching staff" icon="♧"/>
      <StatCard label="Courses" value={stats.courses} note="Active course records" icon="▤"/>
      <StatCard label="Attendance" value={stats.attendance} note="Records maintained" icon="✓"/>
    </div>}
    {user.role === "teacher" && stats && <div className="stats-grid three">
      <StatCard label="Students" value={stats.students} note="In student directory" icon="♙"/>
      <StatCard label="Courses" value={courses.length} note="Available courses" icon="▤"/>
      <StatCard label="Attendance records" value={stats.attendance} note="Records maintained" icon="✓"/>
    </div>}
    {user.role === "student" && <div className="stats-grid three">
      <StatCard label="Available courses" value={courses.length} note="Courses in the portal" icon="▤"/>
      <StatCard label="Attendance entries" value={attendance.length} note="Your recorded classes" icon="✓"/>
      <StatCard label="Attendance rate" value={`${rate}%`} note="Based on recorded entries" icon="%"/>
    </div>}
    <section className="panel">
      <div className="panel-heading"><div><span className="eyebrow">ACADEMIC</span><h3>Available courses</h3></div><span className="count-tag">{courses.length} courses</span></div>
      {courses.length ? <div className="course-grid">{courses.slice(0,6).map(course=><article className="course-card" key={course._id}><div className="course-code">{course.code}</div><h4>{course.title}</h4><p>{course.description || "No course description added."}</p><div className="course-teacher">Instructor · {course.teacher?.name || "Not assigned"}</div></article>)}</div> : <div className="empty-state">No courses available yet. {user.role === "admin" ? "Create the first course from Courses." : "Please check back later."}</div>}
    </section>
    {user.role === "student" && <section className="panel"><div className="panel-heading"><div><span className="eyebrow">YOUR RECORDS</span><h3>Recent attendance</h3></div></div>
      {attendance.length ? <div className="table-wrap"><table><thead><tr><th>Course</th><th>Date</th><th>Status</th></tr></thead><tbody>{attendance.slice(0,6).map(a=><tr key={a._id}><td>{a.course?.title}</td><td>{new Date(a.date).toLocaleDateString()}</td><td><span className={`status ${a.status}`}>{a.status}</span></td></tr>)}</tbody></table></div> : <div className="empty-state">No attendance records found yet.</div>}
    </section>}
  </div>;
}
