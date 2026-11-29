import React from 'react';
import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const blank = { title:"", code:"", description:"", teacher:"" };

export default function Courses() {
  const { user } = useAuth();
  const [courses,setCourses] = useState([]);
  const [teachers,setTeachers] = useState([]);
  const [form,setForm] = useState(blank);
  const [editing,setEditing] = useState("");
  const [error,setError] = useState("");
  const [message,setMessage] = useState("");
  const admin = user.role === "admin";

  const load = async () => {
    try {
      const r = await api.get("/courses"); setCourses(r.data.data||[]);
      if (admin) { const u = await api.get("/admin/users"); setTeachers((u.data.data||[]).filter(x=>x.role==="teacher")); }
    } catch(e) { setError(e.response?.data?.message||"Could not load courses."); }
  };
  useEffect(()=>{load();},[]);
  const submit = async e => {
    e.preventDefault(); setError(""); setMessage("");
    try {
      if(editing) await api.put(`/courses/${editing}`,form);
      else await api.post("/courses",form);
      setMessage(editing ? "Course updated." : "Course created.");
      setForm(blank); setEditing(""); await load();
    } catch(e) { setError(e.response?.data?.message||"Could not save course."); }
  };
  const edit = c => { setEditing(c._id); setForm({title:c.title,code:c.code,description:c.description||"",teacher:c.teacher?._id||""}); setMessage(""); };
  const remove = async id => {
    if(!window.confirm("Delete this course?")) return;
    try { await api.delete(`/courses/${id}`); setMessage("Course deleted."); await load(); }
    catch(e) { setError(e.response?.data?.message||"Could not delete course."); }
  };
  return <div className="page-stack"><div className="page-heading"><div><span className="eyebrow">ACADEMICS</span><h1>Courses</h1><p>Explore and manage academic courses.</p></div><span className="count-tag">{courses.length} courses</span></div>
    {error&&<div className="alert error">{error}</div>}{message&&<div className="alert success">{message}</div>}
    {admin&&<section className="panel"><div className="panel-heading"><div><span className="eyebrow">ADMIN TOOL</span><h3>{editing?"Update course":"Add a course"}</h3></div></div>
      <form className="inline-form" onSubmit={submit}>
        <label>Course title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Data Structures"/></label>
        <label>Course code<input required value={form.code} onChange={e=>setForm({...form,code:e.target.value})} placeholder="e.g. CSE202"/></label>
        <label>Assign teacher<select required value={form.teacher} onChange={e=>setForm({...form,teacher:e.target.value})}><option value="">Select teacher</option>{teachers.map(t=><option key={t._id} value={t._id}>{t.name}</option>)}</select></label>
        <label className="wide-field">Description<input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Short course description"/></label>
        <div className="form-actions"><button className="primary-btn compact">{editing?"Save changes":"Create course"}</button>{editing&&<button type="button" className="secondary-btn" onClick={()=>{setEditing("");setForm(blank)}}>Cancel</button>}</div>
      </form>
    </section>}
    <div className="course-grid">{courses.map(c=><article className="course-card" key={c._id}><div className="course-card-top"><span className="course-code">{c.code}</span>{admin&&<div className="row-actions"><button onClick={()=>edit(c)}>Edit</button><button className="danger-text" onClick={()=>remove(c._id)}>Delete</button></div>}</div><h3>{c.title}</h3><p>{c.description||"No description available."}</p><div className="course-teacher">Instructor · {c.teacher?.name||"Not assigned"}</div></article>)}</div>
    {!courses.length&&<div className="panel empty-state">No courses have been created yet.</div>}
  </div>;
}
