
import { useState, useEffect } from "react";
import Sidebar from "../../components/layout/Sidebar";
import api from "../../api/axios";
import toast from "react-hot-toast";

export default function OffersHR() {
  const [offers, setOffers]   = useState([]);
  const [meta,   setMeta]     = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState("");

  const load = () => {
    const params = filter ? {status:filter} : {};
    api.get("/offers",{params}).then(r=>{setOffers(r.data.data);setMeta(r.data.meta||{});setLoading(false);}).catch(()=>setLoading(false));
  };
  useEffect(()=>{ load(); },[filter]);

  const sendOffer = async id => {
    try { await api.post(`/offers/${id}/send`); toast.success("Offer sent to candidate!"); load(); }
    catch(err) { toast.error(err.response?.data?.message||"Failed"); }
  };

  const downloadOffer = async (id, num) => {
    try {
      const r = await api.get(`/offers/${id}/download`,{responseType:"blob"});
      const url = URL.createObjectURL(new Blob([r.data],{type:"application/pdf"}));
      const a = document.createElement("a"); a.href=url; a.download=`Offer_${num}.pdf`; a.click();
    } catch { toast.error("Download failed"); }
  };

  const statusColor = s => ({draft:"#64748b",sent:"#1e40af",accepted:"#065f46",rejected:"#991b1b",expired:"#6b7280"}[s]||"#64748b");
  const statusBg    = s => ({draft:"#f1f5f9",sent:"#dbeafe",accepted:"#d1fae5",rejected:"#fee2e2",expired:"#f1f5f9"}[s]||"#f1f5f9");

  return (
    <div>
      <div className="hf-sidebar"><Sidebar/></div>
      <div className="hf-main">
        <div className="hf-topbar">
          <span className="hf-topbar-title"><i className="bi bi-envelope-paper me-2"></i>Offer Letters</span>
          <select className="form-select form-select-sm" style={{width:150}} value={filter} onChange={e=>{setFilter(e.target.value);setLoading(true);}}>
            <option value="">All Status</option>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
            <option value="expired">Expired</option>
          </select>
        </div>
        <div className="hf-page">
          {loading ? <div className="text-center py-5"><div className="spinner-border text-primary"></div></div> : (
            <div className="row g-4">
              {offers.map(o=>(
                <div key={o.id} className="col-md-6 col-lg-4">
                  <div className="hf-card p-4 h-100" style={{borderTop:`4px solid ${statusColor(o.status)}`}}>
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <span className="badge" style={{background:statusBg(o.status),color:statusColor(o.status),padding:"4px 12px",borderRadius:20,fontSize:".73rem"}}>{o.status.toUpperCase()}</span>
                      <small className="text-muted">{o.offer_number}</small>
                    </div>
                    <h6 className="fw-bold mb-1">{o.designation}</h6>
                    <div className="text-muted mb-1" style={{fontSize:".82rem"}}><i className="bi bi-person me-1"></i>{o.candidate?.name}</div>
                    <div className="text-muted mb-2" style={{fontSize:".8rem"}}><i className="bi bi-briefcase me-1"></i>{o.job?.title}</div>
                    <div className="mb-1" style={{fontSize:".85rem"}}>
                      <span className="fw-bold text-success" style={{fontSize:"1rem"}}>₹{(o.salary_ctc/100000).toFixed(2)}L</span>
                      <span className="text-muted ms-1" style={{fontSize:".76rem"}}>CTC</span>
                    </div>
                    {o.joining_date&&<div style={{fontSize:".78rem",color:"#64748b"}}><i className="bi bi-calendar me-1"></i>Joining: {new Date(o.joining_date).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}</div>}
                    {o.expires_at&&<div style={{fontSize:".76rem",color:o.status==="sent"?"#ef4444":"#64748b"}}><i className="bi bi-clock me-1"></i>Expires: {new Date(o.expires_at).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</div>}
                    {o.sent_at&&<div style={{fontSize:".75rem",color:"#64748b",marginTop:4}}><i className="bi bi-send me-1"></i>Sent: {new Date(o.sent_at).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</div>}
                    <div className="d-flex gap-2 mt-3">
                      <button className="btn btn-outline-secondary btn-sm" onClick={()=>downloadOffer(o.id,o.offer_number)}><i className="bi bi-download me-1"></i>PDF</button>
                      {o.status==="draft"&&<button className="btn btn-primary btn-sm flex-1" onClick={()=>sendOffer(o.id)}><i className="bi bi-send me-1"></i>Send</button>}
                    </div>
                    {o.status==="accepted"&&<div className="alert alert-success py-2 mt-3 mb-0 text-center" style={{fontSize:".82rem"}}>🎉 Offer Accepted!</div>}
                    {o.status==="rejected"&&o.candidate_response&&<div className="alert alert-light py-2 mt-3 mb-0" style={{fontSize:".78rem"}}><i className="bi bi-chat me-1"></i>{o.candidate_response}</div>}
                  </div>
                </div>
              ))}
              {offers.length===0&&<div className="col-12 text-center py-5 text-muted"><i className="bi bi-envelope-paper d-block mb-3" style={{fontSize:"4rem",color:"#d1d5db"}}></i><h5>No offer letters yet</h5><p style={{fontSize:".88rem"}}>Generate offers from the application detail page.</p></div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
