import { useState, useEffect } from "react";
import Sidebar from "../../components/layout/Sidebar";
import api from "../../api/axios";
import toast from "react-hot-toast";
export default function MyInterviews(){
  const [interviews,setInterviews]=useState([]); const [loading,setLoading]=useState(true);
  const load=()=>{api.get("/candidate/interviews").then(r=>{setInterviews(r.data.data);setLoading(false);}).catch(()=>setLoading(false));};
  useEffect(()=>{load();},[]);
  const confirm=async id=>{try{await api.put(`/interviews/${id}/confirm`);toast.success("Interview confirmed!");load();}catch{toast.error("Could not confirm");}};
  const statusBadge=s=>{const m={scheduled:"bg-warning text-dark",confirmed:"bg-success",completed:"bg-secondary",cancelled:"bg-danger",no_show:"bg-danger"};return <span className={`badge ${m[s]||"bg-secondary"}`} style={{fontSize:".72rem"}}>{s.replace("_"," ").toUpperCase()}</span>;};
  return <div><div className="hf-sidebar"><Sidebar/></div><div className="hf-main">
    <div className="hf-topbar"><span className="hf-topbar-title"><i className="bi bi-calendar-event me-2"></i>My Interviews</span></div>
    <div className="hf-page">
      {loading?<div className="text-center py-5"><div className="spinner-border text-primary"></div></div>:
       interviews.length===0?<div className="text-center py-5 text-muted"><i className="bi bi-calendar-event d-block mb-3" style={{fontSize:"4rem",color:"#d1d5db"}}></i><h5>No interviews scheduled</h5></div>:
      <div className="row g-4">{interviews.map(i=><div key={i.id} className="col-md-6 col-lg-4"><div className="hf-card p-4 h-100">
        <div className="d-flex justify-content-between mb-2">{statusBadge(i.status)}<span className="badge" style={{background:"var(--primary-light)",color:"var(--primary)",fontSize:".7rem"}}>{i.type.replace("_"," ").toUpperCase()}</span></div>
        <h6 className="fw-bold mb-1">{i.round_name}</h6>
        <div className="text-muted mb-3" style={{fontSize:".82rem"}}>{i.job?.title}</div>
        <div className="mb-2" style={{fontSize:".82rem"}}><i className="bi bi-calendar me-2 text-primary"></i><strong>{new Date(i.scheduled_at).toLocaleString("en-IN",{weekday:"short",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"})}</strong></div>
        <div className="mb-2" style={{fontSize:".8rem",color:"#64748b"}}><i className="bi bi-clock me-2"></i>{i.duration_minutes} minutes</div>
        {i.interviewer&&<div className="mb-2" style={{fontSize:".8rem",color:"#64748b"}}><i className="bi bi-person me-2"></i>Interviewer: {i.interviewer.name}</div>}
        {i.location_or_link&&<div className="mb-3" style={{fontSize:".8rem"}}><i className="bi bi-link-45deg me-2 text-primary"></i><a href={i.location_or_link} target="_blank" rel="noreferrer">{i.type==="in_person"?i.location_or_link:"Join Video Call"}</a></div>}
        {i.status==="scheduled"&&!i.candidate_confirmed&&<button className="btn btn-success btn-sm w-100" onClick={()=>confirm(i.id)}><i className="bi bi-check me-1"></i>Confirm Attendance</button>}
        {i.candidate_confirmed&&i.status!=="completed"&&<div className="text-center text-success" style={{fontSize:".82rem"}}><i className="bi bi-check-circle me-1"></i>Confirmed</div>}
      </div></div>)}</div>}
    </div>
  </div></div>;
}