
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Sidebar from "../../components/layout/Sidebar";
import api from "../../api/axios";
import toast from "react-hot-toast";

const STAGES = ["applied","screening","phone_screen","technical","interview","hr_round","offer","hired","rejected"];
const stageLabel = s=>({applied:"Applied",screening:"Screening",phone_screen:"Phone Screen",technical:"Technical",interview:"Interview",hr_round:"HR Round",offer:"Offer",hired:"Hired",rejected:"Rejected",withdrawn:"Withdrawn"}[s]||s);

export default function ApplicationDetail() {
  const { id }   = useParams();
  const [app, setApp]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [note, setNote]       = useState("");
  const [showIntModal, setShowIntModal] = useState(false);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [scoreForm, setScoreForm] = useState({screening_score:"",recruiter_notes:""});
  const [intForm, setIntForm]   = useState({round_number:1,round_name:"Technical Round",type:"video",scheduled_at:"",duration_minutes:60,location_or_link:"",interviewer_id:"",notes:""});
  const [offerForm, setOfferForm]= useState({designation:"",department:"",joining_date:"",salary_ctc:"",probation_months:6,work_location:"",employment_type:"Full-Time",expires_at:"",salary_breakup:{basic:0,hra:0,special_allowance:0,pf:0,medical:0}});
  const [recruiters, setRecruiters] = useState([]);

  const load = () => { api.get(`/applications/${id}`).then(r=>{setApp(r.data.data);setLoading(false);}).catch(()=>setLoading(false)); };
  useEffect(()=>{ load(); api.get("/candidates?role=recruiter").catch(()=>{}); api.get("/admin/users?role=recruiter").then(r=>setRecruiters(r.data.data||[])).catch(()=>{}); },[id]);

  const moveStage = async stage => {
    setSaving(true);
    try { await api.put(`/applications/${id}/stage`,{stage}); toast.success(`Moved to ${stageLabel(stage)}`); load(); }
    catch { toast.error("Could not update stage"); }
    finally { setSaving(false); }
  };

  const saveScore = async () => {
    try { await api.put(`/applications/${id}/score`,scoreForm); toast.success("Score saved"); load(); }
    catch { toast.error("Failed"); }
  };

  const addNote = async () => {
    if (!note.trim()) return;
    try { await api.post(`/applications/${id}/notes`,{note,is_private:true}); setNote(""); load(); toast.success("Note added"); }
    catch { toast.error("Failed"); }
  };

  const scheduleInterview = async () => {
    if (!intForm.scheduled_at||!intForm.round_name) { toast.error("Fill required fields"); return; }
    try {
      await api.post("/interviews",{...intForm,application_id:parseInt(id)});
      toast.success("Interview scheduled!"); setShowIntModal(false); load();
    } catch(err) { toast.error(err.response?.data?.message||"Failed"); }
  };

  const generateOffer = async () => {
    if (!offerForm.designation||!offerForm.salary_ctc) { toast.error("Designation and CTC required"); return; }
    try {
      await api.post("/offers",{...offerForm,application_id:parseInt(id)});
      toast.success("Offer letter generated!"); setShowOfferModal(false); load();
    } catch(err) { toast.error(err.response?.data?.message||"Failed"); }
  };

  const sendReminder = async intId => {
    try { await api.post(`/interviews/${intId}/send-reminder`); toast.success("Reminder sent!"); }
    catch { toast.error("Failed"); }
  };

  if (loading) return <div className="text-center py-5 mt-5"><div className="spinner-border text-primary"></div></div>;
  if (!app) return <div className="text-center py-5 mt-5 text-muted">Application not found.</div>;

  const candidate = app.candidate;
  const profile   = candidate?.candidate_profile;

  return (
    <div>
      <div className="hf-sidebar"><Sidebar/></div>
      <div className="hf-main">
        <div className="hf-topbar">
          <div className="d-flex align-items-center gap-3">
            <Link to="/hr/pipeline" className="btn btn-sm btn-outline-secondary"><i className="bi bi-arrow-left"></i></Link>
            <span className="hf-topbar-title">{candidate?.name} — {app.job?.title}</span>
            <span className={`stage-badge stage-${app.stage}`}>{stageLabel(app.stage)}</span>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-primary btn-sm" onClick={()=>setShowIntModal(true)}><i className="bi bi-calendar-plus me-1"></i>Schedule Interview</button>
            {["offer","hr_round","interview"].includes(app.stage) && (
              <button className="btn btn-primary btn-sm" onClick={()=>setShowOfferModal(true)}><i className="bi bi-envelope-paper me-1"></i>Generate Offer</button>
            )}
          </div>
        </div>
        <div className="hf-page">
          <div className="row g-4">
            {/* Left: Candidate + Job info */}
            <div className="col-lg-4">
              <div className="hf-card p-4 mb-4">
                <div className="text-center mb-3">
                  <div className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-2" style={{width:56,height:56,background:"var(--primary)",color:"#fff",fontSize:"1.4rem",fontWeight:700}}>{candidate?.name?.[0]}</div>
                  <h6 className="fw-bold mb-0">{candidate?.name}</h6>
                  <div style={{fontSize:".8rem",color:"#64748b"}}>{candidate?.email}</div>
                  {candidate?.phone && <div style={{fontSize:".8rem",color:"#64748b"}}>{candidate.phone}</div>}
                </div>
                {profile && (
                  <>
                    {profile.headline && <div className="text-center mb-2" style={{fontSize:".83rem",color:"var(--primary)",fontStyle:"italic"}}>{profile.headline}</div>}
                    <div style={{fontSize:".8rem"}}>
                      {profile.current_company && <div className="mb-1"><i className="bi bi-building me-2 text-muted"></i>{profile.current_company} · {profile.current_role}</div>}
                      {profile.total_experience_years>0 && <div className="mb-1"><i className="bi bi-briefcase me-2 text-muted"></i>{profile.total_experience_years} years exp</div>}
                      {profile.current_location && <div className="mb-1"><i className="bi bi-geo-alt me-2 text-muted"></i>{profile.current_location}</div>}
                      {profile.notice_period_days>=0 && <div className="mb-1"><i className="bi bi-clock me-2 text-muted"></i>{profile.notice_period_days} days notice</div>}
                      {profile.expected_salary && <div className="mb-2"><i className="bi bi-currency-rupee me-2 text-muted"></i>Expected: ₹{(profile.expected_salary/100000).toFixed(1)}L</div>}
                      {profile.skills && (
                        <div className="d-flex flex-wrap gap-1 mt-2">
                          {profile.skills.split(",").slice(0,8).map(s=>(
                            <span key={s} className="badge" style={{background:"#f1f5f9",color:"#475569",fontSize:".7rem"}}>{s.trim()}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    {profile.resume_url && (
                      <a href={profile.resume_url} target="_blank" rel="noreferrer" className="btn btn-outline-primary btn-sm w-100 mt-3">
                        <i className="bi bi-file-earmark-pdf me-1"></i>View Resume
                      </a>
                    )}
                  </>
                )}
              </div>

              {/* Application source & score */}
              <div className="hf-card p-4 mb-4">
                <h6 className="fw-bold mb-3">Application Info</h6>
                <div style={{fontSize:".83rem"}}>
                  <div className="mb-2"><span className="text-muted">Source:</span> <strong className="text-capitalize">{app.source?.replace("_"," ")}</strong></div>
                  <div className="mb-2"><span className="text-muted">Applied:</span> {new Date(app.applied_at).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}</div>
                  {app.recruiter && <div className="mb-2"><span className="text-muted">Recruiter:</span> {app.recruiter?.name}</div>}
                </div>
                <div className="mt-3">
                  <label className="form-label fw-semibold" style={{fontSize:".82rem"}}>Screening Score (0–100)</label>
                  <div className="d-flex gap-2">
                    <input type="number" className="form-control form-control-sm" min={0} max={100} value={scoreForm.screening_score||app.screening_score||""} onChange={e=>setScoreForm(f=>({...f,screening_score:e.target.value}))} placeholder="Score"/>
                    <button className="btn btn-sm btn-outline-primary" onClick={saveScore}>Save</button>
                  </div>
                </div>
                {app.cover_letter && (
                  <div className="mt-3">
                    <div className="fw-semibold mb-1" style={{fontSize:".82rem"}}>Cover Letter</div>
                    <div className="p-2 rounded-3" style={{background:"#f8fafc",fontSize:".8rem",maxHeight:120,overflowY:"auto"}}>{app.cover_letter}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Pipeline, Interviews, Notes */}
            <div className="col-lg-8">
              {/* Pipeline stage mover */}
              <div className="hf-card p-4 mb-4">
                <h6 className="fw-bold mb-3">Move Pipeline Stage</h6>
                <div className="d-flex flex-wrap gap-2">
                  {STAGES.map(s=>(
                    <button key={s} className={`btn btn-sm ${app.stage===s?"btn-primary":"btn-outline-secondary"}`} onClick={()=>moveStage(s)} disabled={saving||app.stage===s}>
                      {stageLabel(s)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interviews */}
              <div className="hf-card p-4 mb-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="fw-bold mb-0">Interviews ({app.interviews?.length||0})</h6>
                  <button className="btn btn-outline-primary btn-sm" onClick={()=>setShowIntModal(true)}><i className="bi bi-plus me-1"></i>Schedule</button>
                </div>
                {app.interviews?.length===0 && <p className="text-muted" style={{fontSize:".85rem"}}>No interviews scheduled yet.</p>}
                {app.interviews?.map(i=>(
                  <div key={i.id} className="mb-3 p-3 rounded-3 border d-flex justify-content-between align-items-start">
                    <div>
                      <div className="fw-semibold" style={{fontSize:".88rem"}}>Round {i.round_number}: {i.round_name}</div>
                      <div style={{fontSize:".78rem",color:"#64748b"}}>
                        <i className="bi bi-calendar me-1"></i>{new Date(i.scheduled_at).toLocaleString("en-IN",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}
                        {i.interviewer && <span className="ms-2"><i className="bi bi-person me-1"></i>{i.interviewer?.name}</span>}
                      </div>
                      {i.location_or_link && <div style={{fontSize:".76rem"}}><i className="bi bi-link me-1"></i><a href={i.location_or_link} target="_blank" rel="noreferrer">Join Link</a></div>}
                      {i.feedback && <div className="mt-1 text-success" style={{fontSize:".78rem"}}><i className="bi bi-chat me-1"></i>{i.feedback.slice(0,80)}...</div>}
                    </div>
                    <div className="d-flex flex-column align-items-end gap-1">
                      <span className={`badge ${i.status==="scheduled"?"bg-warning text-dark":i.status==="completed"?"bg-success":"bg-secondary"}`} style={{fontSize:".7rem"}}>{i.status}</span>
                      {i.candidate_confirmed && <span className="badge bg-info" style={{fontSize:".68rem"}}>Confirmed</span>}
                      <button className="btn btn-xs btn-outline-secondary" style={{fontSize:".73rem",padding:"2px 8px"}} onClick={()=>sendReminder(i.id)}>Remind</button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Offer Letter */}
              {app.offer_letter && (
                <div className="hf-card p-4 mb-4" style={{borderLeft:"4px solid var(--accent)"}}>
                  <h6 className="fw-bold mb-3">🎉 Offer Letter Generated</h6>
                  <div className="row g-2" style={{fontSize:".84rem"}}>
                    <div className="col-md-4"><span className="text-muted">Offer No:</span> <strong>{app.offer_letter.offer_number}</strong></div>
                    <div className="col-md-4"><span className="text-muted">CTC:</span> <strong>₹{(app.offer_letter.salary_ctc/100000).toFixed(2)}L</strong></div>
                    <div className="col-md-4"><span className="text-muted">Status:</span> <span className={`badge offer-${app.offer_letter.status}`}>{app.offer_letter.status.toUpperCase()}</span></div>
                    <div className="col-md-4"><span className="text-muted">Joining:</span> {app.offer_letter.joining_date?new Date(app.offer_letter.joining_date).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"}):"TBD"}</div>
                  </div>
                  {app.offer_letter.status==="draft" && (
                    <button className="btn btn-primary btn-sm mt-3" onClick={async()=>{ await api.post(`/offers/${app.offer_letter.id}/send`); toast.success("Offer sent!"); load(); }}>
                      <i className="bi bi-send me-1"></i>Send to Candidate
                    </button>
                  )}
                </div>
              )}

              {/* Notes */}
              <div className="hf-card p-4">
                <h6 className="fw-bold mb-3">Recruiter Notes</h6>
                <div className="d-flex gap-2 mb-3">
                  <textarea className="form-control form-control-sm" rows={2} placeholder="Add a note about this candidate..." value={note} onChange={e=>setNote(e.target.value)}/>
                  <button className="btn btn-primary btn-sm" onClick={addNote} style={{flexShrink:0}}>Add</button>
                </div>
                {app.notes?.map(n=>(
                  <div key={n.id} className="mb-3 p-3 rounded-3" style={{background:"#f8fafc"}}>
                    <div className="d-flex justify-content-between mb-1">
                      <span className="fw-semibold" style={{fontSize:".82rem"}}>{n.user?.name}</span>
                      <small className="text-muted">{new Date(n.created_at).toLocaleDateString("en-IN",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</small>
                    </div>
                    <div style={{fontSize:".83rem"}}>{n.note}</div>
                  </div>
                ))}
                {app.notes?.length===0 && <p className="text-muted" style={{fontSize:".83rem"}}>No notes yet.</p>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interview Modal */}
      {showIntModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{background:"rgba(0,0,0,.5)"}}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header"><h5 className="modal-title fw-bold">Schedule Interview</h5><button className="btn-close" onClick={()=>setShowIntModal(false)}></button></div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-md-6"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Round Name *</label><input className="form-control" value={intForm.round_name} onChange={e=>setIntForm(f=>({...f,round_name:e.target.value}))}/></div>
                  <div className="col-md-3"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Round #</label><input type="number" className="form-control" min={1} value={intForm.round_number} onChange={e=>setIntForm(f=>({...f,round_number:+e.target.value}))}/></div>
                  <div className="col-md-3"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Type</label><select className="form-select" value={intForm.type} onChange={e=>setIntForm(f=>({...f,type:e.target.value}))}><option value="video">Video</option><option value="phone">Phone</option><option value="in_person">In Person</option><option value="technical">Technical</option><option value="hr">HR</option></select></div>
                  <div className="col-md-6"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Scheduled At *</label><input type="datetime-local" className="form-control" value={intForm.scheduled_at} onChange={e=>setIntForm(f=>({...f,scheduled_at:e.target.value}))}/></div>
                  <div className="col-md-3"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Duration (mins)</label><input type="number" className="form-control" value={intForm.duration_minutes} onChange={e=>setIntForm(f=>({...f,duration_minutes:+e.target.value}))}/></div>
                  <div className="col-md-3"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Interviewer</label><select className="form-select" value={intForm.interviewer_id} onChange={e=>setIntForm(f=>({...f,interviewer_id:e.target.value}))}><option value="">Select</option>{recruiters.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
                  <div className="col-12"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Video Link / Location</label><input className="form-control" value={intForm.location_or_link} onChange={e=>setIntForm(f=>({...f,location_or_link:e.target.value}))} placeholder="https://meet.google.com/..."/></div>
                  <div className="col-12"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Notes for Candidate</label><textarea className="form-control" rows={2} value={intForm.notes} onChange={e=>setIntForm(f=>({...f,notes:e.target.value}))}/></div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={()=>setShowIntModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={scheduleInterview}>Schedule Interview</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Offer Modal */}
      {showOfferModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{background:"rgba(0,0,0,.5)",overflowY:"auto"}}>
          <div className="modal-dialog modal-lg" style={{marginTop:20}}>
            <div className="modal-content">
              <div className="modal-header"><h5 className="modal-title fw-bold">Generate Offer Letter</h5><button className="btn-close" onClick={()=>setShowOfferModal(false)}></button></div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-md-6"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Designation *</label><input className="form-control" value={offerForm.designation} onChange={e=>setOfferForm(f=>({...f,designation:e.target.value}))} placeholder={app.job?.title}/></div>
                  <div className="col-md-6"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Department</label><input className="form-control" value={offerForm.department} onChange={e=>setOfferForm(f=>({...f,department:e.target.value}))}/></div>
                  <div className="col-md-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Annual CTC (₹) *</label><input type="number" className="form-control" value={offerForm.salary_ctc} onChange={e=>setOfferForm(f=>({...f,salary_ctc:e.target.value}))}/></div>
                  <div className="col-md-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Joining Date</label><input type="date" className="form-control" value={offerForm.joining_date} onChange={e=>setOfferForm(f=>({...f,joining_date:e.target.value}))}/></div>
                  <div className="col-md-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Offer Expires</label><input type="date" className="form-control" value={offerForm.expires_at} onChange={e=>setOfferForm(f=>({...f,expires_at:e.target.value}))}/></div>
                  <div className="col-md-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Work Location</label><input className="form-control" value={offerForm.work_location} onChange={e=>setOfferForm(f=>({...f,work_location:e.target.value}))}/></div>
                  <div className="col-md-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Employment Type</label><input className="form-control" value={offerForm.employment_type} onChange={e=>setOfferForm(f=>({...f,employment_type:e.target.value}))}/></div>
                  <div className="col-md-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Probation (months)</label><input type="number" className="form-control" min={0} value={offerForm.probation_months} onChange={e=>setOfferForm(f=>({...f,probation_months:+e.target.value}))}/></div>
                  <div className="col-12"><div className="fw-semibold mb-2" style={{fontSize:".84rem"}}>Salary Breakup (Monthly ₹)</div>
                    <div className="row g-2">
                      {["basic","hra","special_allowance","pf","medical"].map(k=>(
                        <div key={k} className="col-md-4"><label style={{fontSize:".78rem",color:"#64748b",textTransform:"capitalize"}}>{k.replace("_"," ")}</label>
                          <input type="number" className="form-control form-control-sm" value={offerForm.salary_breakup[k]} onChange={e=>setOfferForm(f=>({...f,salary_breakup:{...f.salary_breakup,[k]:+e.target.value}}))}/>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="col-12"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Additional Terms</label><textarea className="form-control" rows={2} value={offerForm.additional_terms} onChange={e=>setOfferForm(f=>({...f,additional_terms:e.target.value}))}/></div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={()=>setShowOfferModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={generateOffer}><i className="bi bi-file-earmark-pdf me-1"></i>Generate Offer PDF</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
