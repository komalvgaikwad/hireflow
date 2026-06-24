import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../../components/layout/Sidebar";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";
const stageLabel=s=>({applied:"Applied",screening:"Screening",phone_screen:"Phone Screen",technical:"Technical",interview:"Interview",hr_round:"HR Round",offer:"Offer",hired:"Hired",rejected:"Rejected",withdrawn:"Withdrawn"}[s]||s);
export default function CandidateDash(){
  const {user}=useAuth(); const [data,setData]=useState(null); const [loading,setLoading]=useState(true);
  useEffect(()=>{api.get("/dashboard").then(r=>{setData(r.data.data);setLoading(false);}).catch(()=>setLoading(false));},[]);
  if(loading) return <div className="text-center py-5 mt-5"><div className="spinner-border text-primary"></div></div>;
  const kpis=data?[{label:"Applications Sent",value:data.total_applications,icon:"bi-file-earmark-text",bg:"#EEF2FF",ic:"var(--primary)"},{label:"In Pipeline",value:data.in_pipeline,icon:"bi-funnel",bg:"#fef3c7",ic:"#92400e"},{label:"Interviews",value:data.upcoming_interviews,icon:"bi-calendar-event",bg:"#d1fae5",ic:"#065f46"},{label:"Pending Offers",value:data.pending_offers,icon:"bi-envelope-open",bg:"#fce7f3",ic:"#9d174d"}]:[];
  return <div><div className="hf-sidebar"><Sidebar/></div><div className="hf-main">
    <div className="hf-topbar"><span className="hf-topbar-title">Welcome back, {user?.name?.split(" ")[0]}! 👋</span><Link to="/jobs" className="btn btn-primary btn-sm"><i className="bi bi-search me-1"></i>Browse Jobs</Link></div>
    <div className="hf-page">
      <div className="row g-3 mb-4">{kpis.map(k=><div key={k.label} className="col-6 col-lg-3"><div className="kpi-card"><div className="d-flex align-items-center gap-3"><div className="kpi-icon" style={{background:k.bg}}><i className={`bi ${k.icon}`} style={{color:k.ic}}></i></div><div><div className="kpi-value">{k.value}</div><div className="kpi-label">{k.label}</div></div></div></div></div>)}</div>
      <div className="row g-4">
        <div className="col-lg-7"><div className="hf-card p-4">
          <div className="d-flex justify-content-between align-items-center mb-3"><h6 className="fw-bold mb-0">My Applications</h6><Link to="/my-applications" className="btn btn-outline-primary btn-sm">View All</Link></div>
          {data?.applications?.length===0&&<div className="text-center py-4 text-muted"><i className="bi bi-file-earmark-text d-block mb-2" style={{fontSize:"2.5rem"}}></i><div style={{fontSize:".88rem"}}>No applications yet.</div><Link to="/jobs" className="btn btn-primary btn-sm mt-2">Browse Jobs</Link></div>}
          {data?.applications?.slice(0,5).map(a=><div key={a.id} className="d-flex align-items-center gap-3 mb-3 p-3 rounded-3" style={{background:"#f8fafc"}}>
            <div className="rounded-3 d-flex align-items-center justify-content-center" style={{width:44,height:44,background:"var(--primary)",color:"#fff",flexShrink:0}}><i className="bi bi-briefcase"></i></div>
            <div className="flex-1 min-w-0"><div className="fw-semibold text-truncate" style={{fontSize:".9rem"}}>{a.job?.title}</div><div className="text-muted" style={{fontSize:".76rem"}}>{a.job?.location}</div></div>
            <span className={`stage-badge stage-${a.stage}`}>{stageLabel(a.stage)}</span>
          </div>)}
        </div></div>
        <div className="col-lg-5">
          <div className="hf-card p-4 mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3"><h6 className="fw-bold mb-0">Upcoming Interviews</h6><Link to="/my-interviews" className="btn btn-outline-primary btn-sm">All</Link></div>
            {data?.upcoming_interviews_list?.length===0&&<p className="text-muted" style={{fontSize:".85rem"}}>No upcoming interviews.</p>}
            {data?.upcoming_interviews_list?.map(i=><div key={i.id} className="mb-3 p-3 rounded-3 border">
              <div className="fw-semibold" style={{fontSize:".88rem"}}>{i.round_name}</div>
              <div className="text-muted" style={{fontSize:".78rem"}}>{i.job?.title}</div>
              <div className="text-primary mt-1" style={{fontSize:".8rem"}}><i className="bi bi-calendar me-1"></i>{new Date(i.scheduled_at).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</div>
              {i.location_or_link&&<div style={{fontSize:".76rem",color:"#64748b"}}><i className="bi bi-link-45deg me-1"></i><a href={i.location_or_link} target="_blank" rel="noreferrer">Join Link</a></div>}
            </div>)}
          </div>
          {data?.offers?.length>0&&<div className="hf-card p-4" style={{borderLeft:"4px solid var(--accent)"}}>
            <h6 className="fw-bold mb-3">🎉 Offer Received!</h6>
            {data.offers.map(o=><div key={o.id}><div className="fw-semibold" style={{fontSize:".9rem"}}>{o.job?.title}</div><div className="text-muted" style={{fontSize:".8rem"}}>CTC: ₹{(o.salary_ctc/100000).toFixed(2)}L</div>{o.expires_at&&<div className="text-danger" style={{fontSize:".76rem"}}>Expires: {new Date(o.expires_at).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</div>}<Link to="/my-offers" className="btn btn-primary btn-sm mt-2 w-100">Review Offer</Link></div>)}
          </div>}
        </div>
      </div>
    </div>
  </div></div>;
}