import React from 'react';
import { useEffect, useState } from "react";
import api from "../services/api";

export default function Users() {
  const [users,setUsers] = useState([]);
  const [form,setForm] = useState({name:"",email:"",password:"",role:"teacher"});
  const [error,setError] = useState("");
  const [message,setMessage] = useState("");
  const load = async()=>{try{const r=await api.get("/admin/users");setUsers(r.data.data||[]);}catch(e){setError(e.response?.data?.message||"Could not load users.");}};
  useEffect(()=>{load();},[]);
  const submit=async e=>{e.preventDefault();setError("");setMessage("");try{await api.post("/admin/users",form);setMessage(`${form.role} account created.`);setForm({name:"",email:"",password:"",role:"teacher"});load();}catch(e){setError(e.response?.data?.message||"Could not create account.");}};
  return <div className="page-stack"><div className="page-heading"><div><span className="eyebrow">ADMINISTRATION</span><h1>User management</h1><p>Create staff and student accounts and review registered users.</p></div><span className="count-tag">{users.length} accounts</span></div>
    {error&&<div className="alert error">{error}</div>}{message&&<div className="alert success">{message}</div>}
    <section className="panel"><div className="panel-heading"><div><span className="eyebrow">NEW ACCOUNT</span><h3>Create a user</h3></div></div>
      <form className="inline-form" onSubmit={submit}>
        <label>Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
        <label>Email<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label>
        <label>Temporary password<input type="password" minLength="8" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>
        <label>Role<select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="teacher">Teacher</option><option value="student">Student</option></select></label>
        <div className="form-actions"><button className="primary-btn compact">Create account</button></div>
      </form>
    </section>
    <section className="panel"><div className="panel-heading"><div><span className="eyebrow">DIRECTORY</span><h3>All accounts</h3></div></div><div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead><tbody>{users.map(u=><tr key={u._id}><td><div className="person-cell"><span className="avatar small">{u.name[0]}</span><strong>{u.name}</strong></div></td><td>{u.email}</td><td><span className={`role-pill ${u.role}`}>{u.role}</span></td><td>{new Date(u.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div></section>
  </div>;
}
