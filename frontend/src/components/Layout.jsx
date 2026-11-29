import React from 'react';
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = [
    { to: "/dashboard", label: "Overview", roles: ["admin","teacher","student"] },
    { to: "/students", label: "Students", roles: ["admin","teacher"] },
    { to: "/courses", label: "Courses", roles: ["admin","teacher","student"] },
    { to: "/attendance", label: "Attendance", roles: ["admin","teacher","student"] },
    { to: "/users", label: "User management", roles: ["admin"] }
  ];
  const signOut = () => { logout(); navigate("/login"); };
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">C</span><span>CampusFlow<small>STUDENT MANAGEMENT</small></span></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav>{links.filter(link => link.roles.includes(user.role)).map(link =>
        <NavLink key={link.to} to={link.to} className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <span className="nav-dot"></span>{link.label}
        </NavLink>
      )}</nav>
      <div className="sidebar-bottom">
        <div className="user-mini"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div><strong>{user.name}</strong><small>{user.role}</small></div></div>
        <button className="logout-btn" onClick={signOut}>↗ Sign out</button>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div><span className="eyebrow">CAMPUS PORTAL</span><h2>Welcome back, {user.name.split(" ")[0]}</h2></div><span className={`role-pill ${user.role}`}>{user.role}</span></header>
      <div className="content"><Outlet /></div>
      <footer>CampusFlow · Student Management System · Web Development 3 Capstone</footer>
    </main>
  </div>;
}
