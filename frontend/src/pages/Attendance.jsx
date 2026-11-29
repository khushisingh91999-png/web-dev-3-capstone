import React from 'react';
import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const initial = { student:"", course:"", date:new Date().toISOString().slice(0,10), status:"present", remarks:"" };

export default function Attendance() {
  const { user } = useAuth();
  const staff = ["admin","teacher"].includes(user.role);
  const [records,setRecords] = useState([]);
  const [students,setStudents] = useState([]);
  const [courses,setCourses] = useState([]);
  const [form,setForm] = useState(initial);
  const [error,setError] = useState("");
  const [message,setMessage] = useState("");

  const load = async () => {
    try {
      if(staff) {
        const [a,s,c] = await Promise.all([api.get("/attendance"),api.get("/students"),api.get("/courses")]);
        setRecords(a.data.data||[]); setStudents(s.data.data||[]); setCourses(c.data.data||[]);
      } else {
        const a = await api.get("/attendance/my"); setRecords(a.data.data||[]);
      }
    } catch(e) { setError(e.response?.data?.message||"Could not load attendance."); }
  };
  useEffect(()=>{load();},[]);
  const submit = async e => {
    e.preventDefault(); setError(""); setMessage("");
    try {
      await api.post("/attendance",form);
      setMessage("Attendance recorded successfully."); setForm({...initial,date:new Date().toISOString().slice(0,10)}); await load();
    } catch(e) { setError(e.response?.data?.message||"Could not record attendance. Check whether a record already exists for this student, course and date."); }
  };
  return <div className="page-stack"><div className="page-heading"><div><span className="eyebrow">ACADEMIC RECORDS</span><h1>Attendance</h1><p>{staff?"Record and review student attendance.":"Review your personal attendance history."}</p></div><span className="count-tag">{records.length} records</span></div>
    {error&&<div className="alert error">{error}</div>}{message&&<div className="alert success">{message}</div>}
    {staff&&<section className="panel"><div className="panel-heading"><div><span className="eyebrow">ATTENDANCE ENTRY</span><h3>Record a class attendance</h3></div></div>
      <form className="inline-form" onSubmit={submit}>
        <label>Student<select required value={form.student} onChange={e=>setForm({...form,student:e.target.value})}><option value="">Select student</option>{students.map(s=><option key={s._id} value={s._id}>{s.name} — {s.email}</option>)}</select></label>
        <label>Course<select required value={form.course} onChange={e=>setForm({...form,course:e.target.value})}><option value="">Select course</option>{courses.map(c=><option key={c._id} value={c._id}>{c.code} — {c.title}</option>)}</select></label>
        <label>Date<input type="date" required value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label>
        <label>Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="present">Present</option><option value="absent">Absent</option><option value="late">Late</option></select></label>
        <label className="wide-field">Remarks<input value={form.remarks} onChange={e=>setForm({...form,remarks:e.target.value})} placeholder="Optional remarks"/></label>
        <div className="form-actions"><button className="primary-btn compact">Save attendance</button></div>
      </form>
    </section>}
    <section className="panel"><div className="panel-heading"><div><span className="eyebrow">RECORD HISTORY</span><h3>{staff?"Attendance records":"My attendance"}</h3></div></div>
      <div className="table-wrap"><table><thead><tr>{staff&&<th>Student</th>}<th>Course</th><th>Date</th><th>Status</th><th>Remarks</th>{staff&&<th>Marked by</th>}</tr></thead><tbody>{records.map(r=><tr key={r._id}>{staff&&<td>{r.student?.name}</td>}<td>{r.course?.title||"—"}</td><td>{new Date(r.date).toLocaleDateString()}</td><td><span className={`status ${r.status}`}>{r.status}</span></td><td>{r.remarks||"—"}</td>{staff&&<td>{r.markedBy?.name||"—"}</td>}</tr>)}</tbody></table>{!records.length&&<div className="empty-state">No attendance records yet.</div>}</div>
    </section>
  </div>;
}
