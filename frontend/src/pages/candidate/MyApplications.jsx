import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../../components/layout/Sidebar";
import api from "../../api/axios";
import toast from "react-hot-toast";
const STAGES={applied:"Applied",screening:"Screening",phone_screen:"Phone Screen",technical:"Technical",interview:"Interview",hr_round:"HR Round",offer:"Offer",hired:"Hired",rejected:"Rejected",withdrawn:"Withdrawn"};
const STAGE_ORDER=["applied","screening","phone_screen","technical","interview","hr_round","offer","hired"];
const progressPct=s=>{const i=STAGE_ORDER.indexOf(s);return i<0?0:Math.round((i/7)*100);};
export default function MyApplications(){
  const [apps,setApps]=useState([]); const [loading,setLoading]=useState(true); const [selected,setSelected]=useState(null);
  const load=()=>{api.get("/candidate/applications").then(r=>{setApps(r.data.data);setLoading(false);}).catch(()=>setLoading(false));};
  useEffect(()=>{load();},[]);
  const withdraw=async id=>{if(!window.confirm("Withdraw this application?"))return;try{await api.put(`/candidate/applications/${id}/withdraw`);toast.success("Withdrawn");load();}catch(err){toast.error(err.response?.data?.message||"Cannot withdraw");}};
  return <div><div className="hf-sidebar"><Sidebar/></div><div className="hf-main">
    <div className="hf-topbar"><span className="hf-topbar-title"><i className="bi bi-file-earmark-text me-2"></i>My Applications</span></div>
    <div className="hf-page">
      {loading?<div className="text-center py-5"><div className="spinner-border text-primary"></div></div>:
       apps.length===0?<div className="text-center py-5"><i className="bi bi-file-earmark-text d-block mb-3" style={{fontSize:"4rem",color:"#d1d5db"}}></i><h5 className="text-muted">No applications yet</h5><Link to="/jobs" className="btn btn-primary mt-2">Browse Jobs</Link></div>:
      <div className="row g-4">{apps.map(a=><div key={a.id} className="col-md-6 col-lg-4">
        <div className={`hf-card p-4 h-100 ${selected===a.id?"border border-primary":""}`} style={{cursor:"pointer"}} onClick={()=>setSelected(selected===a.id?null:a.id)}>
          <div className="d-flex justify-content-between align-items-start mb-2"><span className={`stage-badge stage-${a.stage}`}>{STAGES[a.stage]}</span><small className="text-muted">{new Date(a.applied_at).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</small></div>
          <h6 className="fw-bold mb-1">{a.job?.title}</h6>
          <div className="text-muted mb-3" style={{fontSize:".8rem"}}><i className="bi bi-geo-alt me-1"></i>{a.job?.location}</div>
          {!["rejected","withdrawn"].includes(a.stage)&&<div className="mb-3"><div className="d-flex justify-content-between mb-1" style={{fontSize:".72rem",color:"#64748b"}}><span>Progress</span><span>{progressPct(a.stage)}%</span></div><div className="hf-progress"><div className="hf-progress-bar" style={{width:`${progressPct(a.stage)}%`}}></div></div></div>}
          {selected===a.id&&<div className="mt-3 pt-3 border-top"><div className="d-flex gap-2 flex-wrap">
            {a.offerLetter&&<Link to="/my-offers" className="btn btn-sm btn-success"><i className="bi bi-envelope-open me-1"></i>View Offer</Link>}
            {!["hired","offer","rejected","withdrawn"].includes(a.stage)&&<button className="btn btn-sm btn-outline-danger" onClick={e=>{e.stopPropagation();withdraw(a.id);}}>Withdraw</button>}
          </div></div>}
        </div>
      </div>)}</div>}
    </div>
  </div></div>;
}