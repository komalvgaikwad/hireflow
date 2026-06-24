import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useState, useEffect } from "react";
import api from "../../api/axios";
export default function Navbar(){
  const {user,logout,isAuth}=useAuth(); const navigate=useNavigate();
  const [notifs,setNotifs]=useState([]); const [unread,setUnread]=useState(0);
  useEffect(()=>{if(isAuth)api.get("/notifications").then(r=>{setNotifs(r.data.data.notifications||[]);setUnread(r.data.data.unread||0);}).catch(()=>{});},[isAuth]);
  const markAllRead=async()=>{await api.put("/notifications/read-all").catch(()=>{});setUnread(0);setNotifs(p=>p.map(n=>({...n,is_read:true})));};
  const dashLink=()=>{if(!user)return "/";if(user.role==="candidate")return "/dashboard";if(user.role==="admin")return "/admin";return "/hr";};
  return <nav className="hf-navbar d-flex align-items-center px-4 gap-3">
    <Link to="/" className="hf-brand me-auto">Hire<span>Flow</span></Link>
    <Link to="/jobs" className="text-decoration-none text-muted d-none d-md-block" style={{fontSize:".9rem"}}>Browse Jobs</Link>
    {isAuth?<div className="d-flex align-items-center gap-2">
      <div className="dropdown">
        <button className="btn btn-light btn-sm position-relative rounded-circle p-2" data-bs-toggle="dropdown"><i className="bi bi-bell"></i>{unread>0&&<span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{fontSize:".6rem"}}>{unread}</span>}</button>
        <div className="dropdown-menu dropdown-menu-end p-0" style={{width:320,maxHeight:380,overflowY:"auto"}}>
          <div className="d-flex justify-content-between align-items-center p-3 border-bottom"><span className="fw-semibold" style={{fontSize:".88rem"}}>Notifications</span>{unread>0&&<button className="btn btn-link btn-sm p-0" style={{fontSize:".78rem"}} onClick={markAllRead}>Mark all read</button>}</div>
          {notifs.length===0&&<div className="text-center text-muted py-4" style={{fontSize:".83rem"}}>No notifications</div>}
          {notifs.map(n=><div key={n.id} className={`p-3 border-bottom ${!n.is_read?"bg-light":""}`} style={{fontSize:".8rem"}}><div className="fw-semibold">{n.title}</div><div className="text-muted">{n.body}</div></div>)}
        </div>
      </div>
      <div className="dropdown">
        <button className="btn btn-light btn-sm d-flex align-items-center gap-2 rounded-pill px-3" data-bs-toggle="dropdown">
          <div className="rounded-circle d-flex align-items-center justify-content-center" style={{width:28,height:28,background:"var(--primary)",color:"#fff",fontSize:".78rem",fontWeight:700}}>{user?.name?.[0]?.toUpperCase()}</div>
          <span className="d-none d-md-inline" style={{fontSize:".84rem"}}>{user?.name?.split(" ")[0]}</span>
          <i className="bi bi-chevron-down" style={{fontSize:".7rem"}}></i>
        </button>
        <ul className="dropdown-menu dropdown-menu-end">
          <li><Link className="dropdown-item" to={dashLink()}><i className="bi bi-speedometer2 me-2"></i>Dashboard</Link></li>
          {user?.role==="candidate"&&<li><Link className="dropdown-item" to="/profile"><i className="bi bi-person me-2"></i>My Profile</Link></li>}
          <li><hr className="dropdown-divider"/></li>
          <li><button className="dropdown-item text-danger" onClick={async()=>{await logout();navigate("/");}}><i className="bi bi-box-arrow-right me-2"></i>Logout</button></li>
        </ul>
      </div>
    </div>:<div className="d-flex gap-2"><Link to="/login" className="btn btn-outline-primary btn-sm">Login</Link><Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link></div>}
  </nav>;
}