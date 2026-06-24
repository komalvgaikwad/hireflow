
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/layout/Sidebar";
import api from "../../api/axios";

const STAGES = [
  {key:"applied",label:"Applied",color:"#94a3b8"},
  {key:"screening",label:"Screening",color:"#f59e0b"},
  {key:"phone_screen",label:"Phone Screen",color:"#60a5fa"},
  {key:"technical",label:"Technical",color:"#a78bfa"},
  {key:"interview",label:"Interview",color:"#34d399"},
  {key:"hr_round",label:"HR Round",color:"#f472b6"},
  {key:"offer",label:"Offer",color:"#22d3ee"},
  {key:"hired",label:"Hired",color:"#4ade80"},
];

export default function Pipeline() {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs]                 = useState([]);
  const [loading, setLoading]           = useState(true);
  const [filterJob, setFilterJob]       = useState("");
  const [search, setSearch]             = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get("/applications?per_page=200"),
      api.get("/jobs?per_page=50"),
    ]).then(([a,j]) => {
      setApplications(a.data.data);
      setJobs(j.data.data);
      setLoading(false);
    }).catch(()=>setLoading(false));
  }, []);

  const filtered = applications.filter(a => {
    const matchJob  = !filterJob || a.job_id == filterJob;
    const matchSrch = !search    || a.candidate?.name?.toLowerCase().includes(search.toLowerCase()) || a.candidate?.email?.toLowerCase().includes(search.toLowerCase());
    return matchJob && matchSrch;
  });

  const byStage = stage => filtered.filter(a => a.stage === stage);

  return (
    <div>
      <div className="hf-sidebar"><Sidebar/></div>
      <div className="hf-main">
        <div className="hf-topbar">
          <span className="hf-topbar-title"><i className="bi bi-funnel me-2"></i>Hiring Pipeline</span>
          <div className="d-flex gap-2">
            <input className="form-control form-control-sm" style={{width:200}} placeholder="Search candidate..." value={search} onChange={e=>setSearch(e.target.value)}/>
            <select className="form-select form-select-sm" style={{width:200}} value={filterJob} onChange={e=>setFilterJob(e.target.value)}>
              <option value="">All Jobs</option>
              {jobs.map(j=><option key={j.id} value={j.id}>{j.title}</option>)}
            </select>
          </div>
        </div>
        <div className="hf-page">
          {loading ? <div className="text-center py-5"><div className="spinner-border text-primary"></div></div> : (
            <div style={{overflowX:"auto"}}>
              <div className="d-flex gap-3" style={{minWidth:1600,paddingBottom:12}}>
                {STAGES.map(stage => (
                  <div key={stage.key} className="pipeline-col" style={{minWidth:200}}>
                    <div className="pipeline-col-header d-flex justify-content-between">
                      <span style={{color:stage.color}}>{stage.label}</span>
                      <span className="badge rounded-pill" style={{background:stage.color+"22",color:stage.color}}>{byStage(stage.key).length}</span>
                    </div>
                    {byStage(stage.key).length === 0 && (
                      <div className="text-center text-muted py-3" style={{fontSize:".75rem"}}>Empty</div>
                    )}
                    {byStage(stage.key).map(a => (
                      <div key={a.id} className="pipeline-card" onClick={()=>navigate(`/hr/applications/${a.id}`)}>
                        <div className="fw-semibold text-truncate" style={{fontSize:".84rem"}}>{a.candidate?.name}</div>
                        <div className="text-muted text-truncate" style={{fontSize:".74rem"}}>{a.job?.title}</div>
                        <div className="d-flex justify-content-between align-items-center mt-2">
                          <span style={{fontSize:".7rem",color:"#94a3b8"}}>{new Date(a.applied_at).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</span>
                          {a.screening_score && (
                            <span style={{fontSize:".7rem",background:a.screening_score>=80?"#d1fae5":a.screening_score>=60?"#fef3c7":"#fee2e2",color:a.screening_score>=80?"#065f46":a.screening_score>=60?"#92400e":"#991b1b",padding:"1px 6px",borderRadius:20}}>{a.screening_score}%</span>
                          )}
                        </div>
                        {a.recruiter && <div style={{fontSize:".7rem",color:"#94a3b8",marginTop:2}}><i className="bi bi-person me-1"></i>{a.recruiter.name}</div>}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
