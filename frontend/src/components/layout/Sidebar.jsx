import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
const candidateLinks=[{to:"/dashboard",icon:"bi-speedometer2",label:"Dashboard"},{to:"/jobs",icon:"bi-search",label:"Browse Jobs"},{to:"/my-applications",icon:"bi-file-earmark-text",label:"My Applications"},{to:"/my-interviews",icon:"bi-calendar-event",label:"Interviews"},{to:"/my-offers",icon:"bi-envelope-open",label:"Offer Letters"},{to:"/profile",icon:"bi-person-circle",label:"My Profile"}];
const hrLinks=[{to:"/hr",icon:"bi-speedometer2",label:"Overview"},{to:"/hr/jobs",icon:"bi-briefcase",label:"Job Postings"},{to:"/hr/pipeline",icon:"bi-funnel",label:"Pipeline"},{to:"/hr/candidates",icon:"bi-people",label:"Candidates"},{to:"/hr/interviews",icon:"bi-calendar-check",label:"Interviews"},{to:"/hr/offers",icon:"bi-envelope-paper",label:"Offer Letters"},{to:"/hr/reports",icon:"bi-bar-chart-line",label:"Reports"}];
const adminLinks=[{to:"/admin",icon:"bi-speedometer2",label:"Dashboard"},{to:"/admin/users",icon:"bi-people",label:"Users"},{to:"/hr/jobs",icon:"bi-briefcase",label:"All Jobs"},{to:"/hr/pipeline",icon:"bi-funnel",label:"Pipeline"},{to:"/hr/reports",icon:"bi-bar-chart-line",label:"Reports"}];
export default function Sidebar(){
  const {user,logout}=useAuth(); const navigate=useNavigate();
  const links=user?.role==="admin"?adminLinks:user?.role==="candidate"?candidateLinks:hrLinks;
  const section=user?.role==="candidate"?"Candidate":user?.role==="admin"?"Admin":"HR Team";
  return <aside className="hf-sidebar">
    <div className="hf-sidebar-brand"><div className="brand">Hire<span>Flow</span></div><small style={{color:"rgba(255,255,255,.4)",fontSize:".73rem"}}>{section} Portal</small></div>
    <nav className="hf-sidebar-nav">
      <div className="hf-nav-section">Navigation</div>
      {links.map(l=><NavLink key={l.to} to={l.to} end className={({isActive})=>`hf-nav-link ${isActive?"active":""}`}><i className={`bi ${l.icon}`}></i>{l.label}</NavLink>)}
    </nav>
    <div className="hf-sidebar-footer">
      <div className="d-flex align-items-center gap-2 mb-3">
        <div className="rounded-circle d-flex align-items-center justify-content-center" style={{width:34,height:34,background:"var(--primary)",color:"#fff",fontWeight:700}}>{user?.name?.[0]?.toUpperCase()}</div>
        <div><div style={{color:"#fff",fontSize:".82rem",fontWeight:600}}>{user?.name}</div><div style={{color:"rgba(255,255,255,.4)",fontSize:".7rem",textTransform:"capitalize"}}>{user?.role?.replace("_"," ")}</div></div>
      </div>
      <button className="hf-nav-link border-0 w-100 text-start bg-transparent" style={{padding:"8px 0"}} onClick={async()=>{await logout();navigate("/");}}><i className="bi bi-box-arrow-left"></i>Logout</button>
    </div>
  </aside>;
}