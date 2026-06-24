
import { useState, useEffect } from "react";
import Sidebar from "../../components/layout/Sidebar";
import api from "../../api/axios";
import toast from "react-hot-toast";

export default function InterviewsHR() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [filterStatus, setFilterStatus] = useState("");
  const [filterDate,   setFilterDate]   = useState("");
  const [selected, setSelected]     = useState(null);
  const [feedback, setFeedback]     = useState({feedback:"",rating:5,outcome:"proceed",status:"completed"});

  const load = () => {
    const params = {};
    if (filterStatus) params.status = filterStatus;
    if (filterDate)   params.date   = filterDate;
    api.get("/interviews",{params}).then(r=>{setInterviews(r.data.data);setLoading(false);}).catch(()=>setLoading(false));
  };
  useEffect(()=>{ load(); },[filterStatus,filterDate]);

  const submitFeedback = async id => {
    try { await api.post(`/interviews/${id}/feedback`,feedback); toast.success("Feedback submitted!"); setSelected(null); load(); }
    catch { toast.error("Failed"); }
  };

  const sendReminder = async id => {
    try { await api.post(`/interviews/${id}/send-reminder`); toast.success("Reminder sent to candidate!"); }
    catch { toast.error("Could not send reminder"); }
  };

  const statusBadge = s => {
    const map = {scheduled:"bg-warning text-dark",confirmed:"bg-success",completed:"bg-secondary",cancelled:"bg-danger",no_show:"bg-danger"};
    return <span className={`badge ${map[s]||"bg-secondary"}`} style={{fontSize:".72rem"}}>{s.replace("_"," ").toUpperCase()}</span>;
  };

  const today = interviews.filter(i=>new Date(i.scheduled_at).toDateString()===new Date().toDateString());
  const upcoming = interviews.filter(i=>new Date(i.scheduled_at)>new Date()&&i.status!=="cancelled");
  const completed = interviews.filter(i=>i.status==="completed");

  return (
    <div>
      <div className="hf-sidebar"><Sidebar/></div>
      <div className="hf-main">
        <div className="hf-topbar">
          <span className="hf-topbar-title"><i className="bi bi-calendar-check me-2"></i>Interviews</span>
          <div className="d-flex gap-2">
            <select className="form-select form-select-sm" style={{width:140}} value={filterStatus} onChange={e=>{setFilterStatus(e.target.value);setLoading(true);}}>
              <option value="">All Status</option>
              <option value="scheduled">Scheduled</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <input type="date" className="form-control form-control-sm" style={{width:150}} value={filterDate} onChange={e=>{setFilterDate(e.target.value);setLoading(true);}}/>
            <button className="btn btn-sm btn-outline-secondary" onClick={()=>{setFilterStatus("");setFilterDate("");setLoading(true);}}>Reset</button>
          </div>
        </div>
        <div className="hf-page">
          {/* Quick stats */}
          <div className="row g-3 mb-4">
            {[{label:"Today",value:today.length,icon:"bi-calendar-day",bg:"#fef3c7",ic:"#92400e"},{label:"Upcoming",value:upcoming.length,icon:"bi-calendar-event",bg:"#dbeafe",ic:"#1e40af"},{label:"Completed",value:completed.length,icon:"bi-check-circle",bg:"#d1fae5",ic:"#065f46"},{label:"Total",value:interviews.length,icon:"bi-collection",bg:"#EEF2FF",ic:"var(--primary)"}].map(k=>(
              <div key={k.label} className="col-6 col-lg-3">
                <div className="kpi-card"><div className="d-flex align-items-center gap-3"><div className="kpi-icon" style={{background:k.bg}}><i className={`bi ${k.icon}`} style={{color:k.ic}}></i></div><div><div className="kpi-value">{k.value}</div><div className="kpi-label">{k.label}</div></div></div></div>
              </div>
            ))}
          </div>

          {loading ? <div className="text-center py-5"><div className="spinner-border text-primary"></div></div> : (
            <div className="hf-card">
              <div className="hf-card-header"><h6>All Interviews ({interviews.length})</h6></div>
              <table className="table table-hover mb-0">
                <thead><tr><th>Candidate</th><th>Job</th><th>Round</th><th>Scheduled</th><th>Type</th><th>Interviewer</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {interviews.map(i=>(
                    <tr key={i.id}>
                      <td><div className="fw-semibold" style={{fontSize:".86rem"}}>{i.candidate?.name}</div><div style={{fontSize:".74rem",color:"#94a3b8"}}>{i.candidate?.email}</div></td>
                      <td style={{fontSize:".83rem",maxWidth:150}}><div className="text-truncate">{i.job?.title}</div></td>
                      <td style={{fontSize:".83rem"}}>{i.round_name}</td>
                      <td style={{fontSize:".8rem"}}>{new Date(i.scheduled_at).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</td>
                      <td><span className="badge" style={{background:"var(--primary-light)",color:"var(--primary)",fontSize:".7rem"}}>{i.type.replace("_"," ")}</span></td>
                      <td style={{fontSize:".82rem"}}>{i.interviewer?.name||"—"}</td>
                      <td>{statusBadge(i.status)}{i.candidate_confirmed&&<span className="badge bg-info ms-1" style={{fontSize:".68rem"}}>Confirmed</span>}</td>
                      <td>
                        <div className="d-flex gap-1">
                          {i.status==="scheduled"&&<button className="btn btn-xs btn-outline-secondary" style={{fontSize:".73rem",padding:"2px 8px"}} onClick={()=>sendReminder(i.id)} title="Send reminder"><i className="bi bi-bell"></i></button>}
                          {["scheduled","confirmed"].includes(i.status)&&<button className="btn btn-xs btn-outline-primary" style={{fontSize:".73rem",padding:"2px 8px"}} onClick={()=>setSelected(i)} title="Submit feedback"><i className="bi bi-chat-text"></i></button>}
                          {i.location_or_link&&<a href={i.location_or_link} target="_blank" rel="noreferrer" className="btn btn-xs btn-outline-success" style={{fontSize:".73rem",padding:"2px 8px"}} title="Join"><i className="bi bi-camera-video"></i></a>}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {interviews.length===0&&<tr><td colSpan="8" className="text-center text-muted py-4">No interviews found.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Feedback Modal */}
      {selected && (
        <div className="modal fade show d-block" tabIndex="-1" style={{background:"rgba(0,0,0,.5)"}}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header"><h5 className="modal-title fw-bold">Interview Feedback — {selected.candidate?.name}</h5><button className="btn-close" onClick={()=>setSelected(null)}></button></div>
              <div className="modal-body">
                <div className="mb-3"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Outcome *</label>
                  <select className="form-select" value={feedback.outcome} onChange={e=>setFeedback(f=>({...f,outcome:e.target.value}))}>
                    <option value="proceed">✅ Proceed to Next Round</option>
                    <option value="hired">🎉 Hire</option>
                    <option value="hold">⏸ Hold</option>
                    <option value="reject">❌ Reject</option>
                  </select>
                </div>
                <div className="mb-3"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Rating (1–5)</label>
                  <div className="d-flex gap-2">{[1,2,3,4,5].map(n=>(
                    <span key={n} style={{fontSize:"1.8rem",cursor:"pointer",color:n<=feedback.rating?"#F59E0B":"#d1d5db"}} onClick={()=>setFeedback(f=>({...f,rating:n}))}>★</span>
                  ))}</div>
                </div>
                <div className="mb-3"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Interview Status</label>
                  <select className="form-select" value={feedback.status} onChange={e=>setFeedback(f=>({...f,status:e.target.value}))}><option value="completed">Completed</option><option value="no_show">No Show</option></select>
                </div>
                <div className="mb-3"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Feedback / Notes *</label>
                  <textarea className="form-control" rows={4} placeholder="Technical skills, communication, overall impression..." value={feedback.feedback} onChange={e=>setFeedback(f=>({...f,feedback:e.target.value}))}/>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={()=>setSelected(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={()=>submitFeedback(selected.id)}>Submit Feedback</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
