
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../../components/layout/Sidebar";
import api from "../../api/axios";

export default function CandidatesList() {
  const [candidates, setCandidates] = useState([]);
  const [meta, setMeta]     = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [skill,  setSkill]  = useState("");
  const [page,   setPage]   = useState(1);

  const load = () => {
    setLoading(true);
    const params = {page};
    if (search) params.search = search;
    if (skill)  params.skill  = skill;
    api.get("/candidates",{params}).then(r=>{setCandidates(r.data.data);setMeta(r.data.meta||{});setLoading(false);}).catch(()=>setLoading(false));
  };
  useEffect(()=>{ load(); },[search,skill,page]);

  return (
    <div>
      <div className="hf-sidebar"><Sidebar/></div>
      <div className="hf-main">
        <div className="hf-topbar">
          <span className="hf-topbar-title"><i className="bi bi-people me-2"></i>Candidate Database ({meta.total||0})</span>
        </div>
        <div className="hf-page">
          <div className="hf-card p-3 mb-4">
            <div className="row g-2">
              <div className="col-md-5">
                <div className="input-group input-group-sm">
                  <span className="input-group-text"><i className="bi bi-search"></i></span>
                  <input className="form-control" placeholder="Search by name or email..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/>
                </div>
              </div>
              <div className="col-md-4">
                <input className="form-control form-control-sm" placeholder="Filter by skill (e.g. PHP)" value={skill} onChange={e=>{setSkill(e.target.value);setPage(1);}}/>
              </div>
              <div className="col-md-3">
                <button className="btn btn-outline-secondary btn-sm w-100" onClick={()=>{setSearch("");setSkill("");setPage(1);}}>Reset</button>
              </div>
            </div>
          </div>

          {loading ? <div className="text-center py-5"><div className="spinner-border text-primary"></div></div> : (
            <>
              <div className="row g-4">
                {candidates.map(c=>(
                  <div key={c.id} className="col-md-6 col-lg-4">
                    <div className="hf-card p-4 h-100">
                      <div className="d-flex align-items-start gap-3 mb-3">
                        <div className="rounded-circle d-flex align-items-center justify-content-center" style={{width:44,height:44,background:"var(--primary)",color:"#fff",fontWeight:700,flexShrink:0}}>{c.name?.[0]}</div>
                        <div className="flex-1 min-w-0">
                          <div className="fw-bold text-truncate">{c.name}</div>
                          <div style={{fontSize:".78rem",color:"#64748b"}}>{c.email}</div>
                          {c.phone&&<div style={{fontSize:".78rem",color:"#64748b"}}>{c.phone}</div>}
                        </div>
                      </div>
                      {c.candidate_profile && (
                        <>
                          {c.candidate_profile.headline&&<div style={{fontSize:".82rem",color:"var(--primary)",fontStyle:"italic",marginBottom:6}}>{c.candidate_profile.headline}</div>}
                          <div style={{fontSize:".78rem",color:"#64748b",marginBottom:8}}>
                            {c.candidate_profile.total_experience_years>0&&<span className="me-2"><i className="bi bi-briefcase me-1"></i>{c.candidate_profile.total_experience_years} yrs</span>}
                            {c.candidate_profile.current_location&&<span><i className="bi bi-geo-alt me-1"></i>{c.candidate_profile.current_location}</span>}
                          </div>
                          {c.candidate_profile.skills&&(
                            <div className="d-flex flex-wrap gap-1 mb-3">
                              {c.candidate_profile.skills.split(",").slice(0,5).map(s=>(
                                <span key={s} className="badge" style={{background:"#f1f5f9",color:"#475569",fontSize:".69rem"}}>{s.trim()}</span>
                              ))}
                            </div>
                          )}
                          {c.candidate_profile.resume_url&&(
                            <a href={c.candidate_profile.resume_url} target="_blank" rel="noreferrer" className="btn btn-outline-primary btn-sm w-100">
                              <i className="bi bi-file-earmark-pdf me-1"></i>View Resume
                            </a>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))}
                {candidates.length===0&&<div className="col-12 text-center py-5 text-muted"><i className="bi bi-people d-block mb-3" style={{fontSize:"4rem",color:"#d1d5db"}}></i><h5>No candidates found</h5></div>}
              </div>
              {meta.last_page>1&&(
                <div className="d-flex justify-content-center gap-2 mt-4">
                  {Array.from({length:meta.last_page},(_,i)=>i+1).map(p=>(
                    <button key={p} className={`btn btn-sm ${meta.current_page===p?"btn-primary":"btn-outline-secondary"}`} onClick={()=>setPage(p)}>{p}</button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
