import React from 'react';
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AuthFrame({ title, subtitle, children }) {
  return <div className="auth-page"><div className="auth-art"><div className="auth-brand"><span className="brand-mark">C</span> CampusFlow</div><div className="art-copy"><span className="eyebrow light">ONE CAMPUS. ONE WORKSPACE.</span><h1>Better records.<br/>Better learning.</h1><p>A simpler way to connect students, teachers and academic information.</p><div className="art-stats"><div><strong>01</strong><span>Organize</span></div><div><strong>02</strong><span>Connect</span></div><div><strong>03</strong><span>Grow</span></div></div></div><div className="art-footer">STUDENT MANAGEMENT PLATFORM</div></div><div className="auth-panel"><div className="auth-box"><span className="eyebrow">CAMPUSFLOW PORTAL</span><h2>{title}</h2><p className="muted">{subtitle}</p>{children}</div></div></div>;
}

export function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;
  const submit = async e => {
    e.preventDefault(); setError(""); setBusy(true);
    try { await login(form.email, form.password); navigate("/dashboard"); }
    catch (err) { setError(err.response?.data?.message || "Could not sign in. Check the API and your details."); }
    finally { setBusy(false); }
  };
  return <AuthFrame title="Welcome back" subtitle="Sign in to continue to your campus workspace.">
    <form onSubmit={submit} className="form-stack">
      {error && <div className="alert error">{error}</div>}
      <label>Email address<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@college.edu"/></label>
      <label>Password<input type="password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Enter your password"/></label>
      <button className="primary-btn" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <span>→</span></button>
    </form>
    <p className="auth-switch">New student? <Link to="/register">Create an account</Link></p>
    <div className="auth-hint"><strong>Local demo admin</strong><br/>admin@example.com · Admin@12345</div>
  </AuthFrame>;
}

export function RegisterPage() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;
  const submit = async e => {
    e.preventDefault(); setError(""); setBusy(true);
    try { await register(form); navigate("/dashboard"); }
    catch (err) { setError(err.response?.data?.message || "Registration failed. Please check your details."); }
    finally { setBusy(false); }
  };
  return <AuthFrame title="Create your account" subtitle="Student registration is open. Your account will receive the Student role.">
    <form onSubmit={submit} className="form-stack">
      {error && <div className="alert error">{error}</div>}
      <label>Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your full name"/></label>
      <label>Email address<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@college.edu"/></label>
      <label>Password<input type="password" minLength="8" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 8 characters"/></label>
      <button className="primary-btn" disabled={busy}>{busy ? "Creating account…" : "Create student account"} <span>→</span></button>
    </form>
    <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
  </AuthFrame>;
}
