import { useState, useEffect } from "react";
import Sidebar from "../../components/layout/Sidebar";
import api from "../../api/axios";
import toast from "react-hot-toast";
export default function MyOffers(){
  const [offers,setOffers]=useState([]); const [loading,setLoading]=useState(true); const [responding,setResponding]=useState(null); const [responseForm,setResponseForm]=useState({response:"accepted",candidate_response:""});
  const load=()=>{api.get("/candidate/offers").then(r=>{setOffers(r.data.data);setLoading(false);}).catch(()=>setLoading(false));};
  useEffect(()=>{load();},[]);
  const respond=async id=>{setResponding(id);try{await api.put(`/offers/${id}/respond`,responseForm);toast.success(responseForm.response==="accepted"?"Offer accepted! 🎉":"Offer declined.");setResponding(null);load();}catch{toast.error("Could not submit");setResponding(null);}};
  const download=async id=>{try{const r=await api.get(`/offers/${id}/download`,{responseType:"blob"});const url=URL.createObjectURL(new Blob([r.data],{type:"application/pdf"}));const a=document.createElement("a");a.href=url;a.download=`Offer_${id}.pdf`;a.click();}catch{toast.error("Download failed");}};
  const statusColor=s=>({draft:"#64748b",sent:"#1e40af",accepted:"#065f46",rejected:"#991b1b",expired:"#6b7280"}[s]||"#64748b");
  const statusBg=s=>({draft:"#f1f5f9",sent:"#dbeafe",accepted:"#d1fae5",rejected:"#fee2e2",expired:"#f1f5f9"}[s]||"#f1f5f9");
  return <div><div className="hf-sidebar"><Sidebar/></div><div className="hf-main">
    <div className="hf-topbar"><span className="hf-topbar-title"><i className="bi bi-envelope-open me-2"></i>Offer Letters</span></div>
    <div className="hf-page">
      {loading?<div className="text-center py-5"><div className="spinner-border text-primary"></div></div>:
       offers.length===0?<div className="text-center py-5 text-muted"><i className="bi bi-envelope d-block mb-3" style={{fontSize:"4rem",color:"#d1d5db"}}></i><h5>No offer letters yet</h5></div>:
      <div className="row g-4">{offers.map(o=><div key={o.id} className="col-md-6 col-lg-4"><div className="hf-card p-4 h-100" style={{borderTop:`4px solid ${statusColor(o.status)}`}}>
        <div className="d-flex justify-content-between mb-3"><span className="badge" style={{background:statusBg(o.status),color:statusColor(o.status),padding:"4px 12px",borderRadius:20,fontSize:".73rem"}}>{o.status.toUpperCase()}</span><small className="text-muted">{o.offer_number}</small></div>
        <h6 className="fw-bold mb-1">{o.designation}</h6>
        <div className="text-muted mb-1" style={{fontSize:".82rem"}}>{o.job?.title} · {o.work_location}</div>
        <div className="mb-2" style={{fontSize:".85rem"}}><span className="fw-bold text-success" style={{fontSize:"1.1rem"}}>₹{(o.salary_ctc/100000).toFixed(2)}L</span><span className="text-muted ms-1" style={{fontSize:".76rem"}}>per annum</span></div>
        {o.joining_date&&<div style={{fontSize:".8rem",color:"#64748b"}}><i className="bi bi-calendar me-1"></i>Joining: {new Date(o.joining_date).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}</div>}
        {o.expires_at&&o.status==="sent"&&<div className="text-danger" style={{fontSize:".78rem"}}><i className="bi bi-clock me-1"></i>Expires: {new Date(o.expires_at).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</div>}
        <div className="d-flex gap-2 mt-3">
          <button className="btn btn-outline-secondary btn-sm" onClick={()=>download(o.id)}><i className="bi bi-download me-1"></i>PDF</button>
          {o.status==="sent"&&<button className="btn btn-primary btn-sm flex-1" onClick={()=>setResponding(responding===o.id?null:o.id)}>Respond</button>}
        </div>
        {responding===o.id&&o.status==="sent"&&<div className="mt-3 p-3 bg-light rounded-3">
          <div className="d-flex gap-3 mb-2">{["accepted","rejected"].map(r=><label key={r} className="form-check-label d-flex align-items-center gap-1" style={{cursor:"pointer",fontSize:".84rem"}}><input type="radio" name={`resp-${o.id}`} value={r} checked={responseForm.response===r} onChange={()=>setResponseForm(f=>({...f,response:r}))}/><span className={r==="accepted"?"text-success fw-semibold":"text-danger fw-semibold"}>{r==="accepted"?"✅ Accept":"❌ Decline"}</span></label>)}</div>
          <textarea className="form-control form-control-sm mb-2" rows={2} placeholder="Add a note..." value={responseForm.candidate_response} onChange={e=>setResponseForm(f=>({...f,candidate_response:e.target.value}))}/>
          <button className={`btn btn-sm w-100 ${responseForm.response==="accepted"?"btn-success":"btn-danger"}`} onClick={()=>respond(o.id)}>Confirm {responseForm.response==="accepted"?"Acceptance":"Decline"}</button>
        </div>}
        {o.status==="accepted"&&<div className="alert alert-success py-2 mt-3 mb-0 text-center" style={{fontSize:".82rem"}}>🎉 Offer Accepted!</div>}
      </div></div>)}</div>}
    </div>
  </div></div>;
}