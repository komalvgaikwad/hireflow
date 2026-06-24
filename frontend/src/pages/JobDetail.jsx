import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import toast from "react-hot-toast";
export default function JobDetail(){
  const {slug}=useParams(); const {user,isAuth}=useAuth(); const navigate=useNavigate();
  const [job,setJob]=useState(null); const [loading,setLoading]=useState(true); const [applied,setApplied]=useState(false); const [applying,setApplying]=useState(false); const [showApply,setShowApply]=useState(false);
  const [form,setForm]=useState({cover_letter:"",source:"direct"});
  useEffect(()=>{
    api.get(`/jobs/${slug}`).then(r=>{setJob(r.data.data);setLoading(false);}).catch(()=>setLoading(false));
    if(isAuth&&user?.role==="candidate"){api.get("/candidate/applications").then(r=>{setApplied(r.data.data.some(a=>a.job?.slug===slug));}).catch(()=>{});}
  },[slug,isAuth]);
  const applyNow=async()=>{
    if(!isAuth){navigate("/login");return;} if(user.role!=="candidate"){toast.error("Only candidates can apply");return;}
    setApplying(true);
    try{await api.post(`/jobs/${job.id}/apply`,form);setApplied(true);setShowApply(false);toast.success("Application submitted!");}
    catch(err){toast.error(err.response?.data?.message||"Application failed");}
    finally{setApplying(false);}
  };
  const tl=t=>({full_time:"Full Time",part_time:"Part Time",contract:"Contract",internship:"Internship",remote:"Remote"}[t]||t);
  if(loading)return <div className="text-center py-5 mt-5"><div className="spinner-border text-primary"></div></div>;
  if(!job)return <div className="text-center py-5 mt-5 text-muted">Job not found.</div>;
  return <div>
    <Navbar/>
    <div style={{background:"linear-gradient(135deg,#0f172a,#2D5BE3)",padding:"48px 0",color:"#fff"}}>
      <div className="container"><div className="row">
        <div className="col-lg-8">
          <span className="badge bg-warning text-dark mb-3">{tl(job.type)}</span>
          <h1 className="fw-bold mb-3" style={{fontSize:"1.8rem"}}>{job.title}</h1>
          <div className="d-flex flex-wrap gap-3 mb-3" style={{fontSize:".85rem",opacity:.85}}>
            {job.location&&<span><i className="bi bi-geo-alt me-1"></i>{job.location}</span>}
            {job.department&&<span><i className="bi bi-building me-1"></i>{job.department.name}</span>}
            <span><i className="bi bi-briefcase me-1"></i>{job.experience_min}–{job.experience_max} years</span>
            {job.salary_min&&<span><i className="bi bi-currency-rupee me-1"></i>{(job.salary_min/100000).toFixed(0)}–{(job.salary_max/100000).toFixed(0)} LPA</span>}
            <span><i className="bi bi-people me-1"></i>{job.vacancies} vacancies</span>
          </div>
          <div className="d-flex flex-wrap gap-2">{(job.skills_required||"").split(",").map(s=><span key={s} className="badge" style={{background:"rgba(255,255,255,.15)",color:"#fff",fontSize:".76rem"}}>{s.trim()}</span>)}</div>
        </div>
        <div className="col-lg-4 mt-4 mt-lg-0">
          <div className="hf-card p-4">
            {applied?<div className="text-center py-2"><i className="bi bi-check-circle-fill text-success d-block mb-2" style={{fontSize:"2rem"}}></i><div className="fw-semibold">Applied!</div><Link to="/my-applications" className="btn btn-outline-primary btn-sm mt-2">Track</Link></div>:
            <button className="btn btn-primary w-100 py-2 fw-semibold" onClick={()=>setShowApply(true)}><i className="bi bi-send me-2"></i>Apply Now</button>}
            <div className="mt-3" style={{fontSize:".78rem",color:"#64748b"}}>
              {job.application_deadline&&<div className="mb-1"><i className="bi bi-calendar me-2"></i>Deadline: {new Date(job.application_deadline).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}</div>}
              <div className="mb-1"><i className="bi bi-people me-2"></i>{job.total_applications} applications</div>
            </div>
          </div>
        </div>
      </div></div>
    </div>
    <div className="container py-5"><div className="row">
      <div className="col-lg-8">
        {job.description&&<div className="hf-card p-4 mb-4"><h5 className="fw-bold mb-3">About this Role</h5><p style={{fontSize:".93rem",lineHeight:1.75}}>{job.description}</p></div>}
        {job.responsibilities?.length>0&&<div className="hf-card p-4 mb-4"><h5 className="fw-bold mb-3">Key Responsibilities</h5><ul style={{fontSize:".9rem",lineHeight:1.8}}>{job.responsibilities.map((r,i)=><li key={i}>{r}</li>)}</ul></div>}
        {job.requirements?.length>0&&<div className="hf-card p-4 mb-4"><h5 className="fw-bold mb-3">Requirements</h5><ul style={{fontSize:".9rem",lineHeight:1.8}}>{job.requirements.map((r,i)=><li key={i}>{r}</li>)}</ul></div>}
      </div>
      <div className="col-lg-4">
        <div className="hf-card p-4">
          <h6 className="fw-bold mb-3">Job Overview</h6>
          {[["Type",tl(job.type)],["Experience",`${job.experience_min}–${job.experience_max} years`],["Location",job.location],["Department",job.department?.name],["Vacancies",job.vacancies],["Salary",job.salary_min?`₹${(job.salary_min/100000).toFixed(0)}–${(job.salary_max/100000).toFixed(0)} LPA`:"Not disclosed"]].map(([label,val])=>val&&<div key={label} className="d-flex justify-content-between mb-2 pb-2 border-bottom"><span style={{fontSize:".83rem",color:"#64748b"}}>{label}</span><span style={{fontSize:".83rem",fontWeight:600}}>{val}</span></div>)}
        </div>
      </div>
    </div></div>
    {showApply&&<div className="modal fade show d-block" tabIndex="-1" style={{background:"rgba(0,0,0,.5)"}}>
      <div className="modal-dialog"><div className="modal-content">
        <div className="modal-header"><h5 className="modal-title fw-bold">Apply for {job.title}</h5><button className="btn-close" onClick={()=>setShowApply(false)}></button></div>
        <div className="modal-body">
          <div className="mb-3"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Cover Letter</label><textarea className="form-control" rows={5} placeholder="Tell us why you are a great fit..." value={form.cover_letter} onChange={e=>setForm({...form,cover_letter:e.target.value})}/></div>
          <div className="mb-3"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>How did you find this job?</label>
            <select className="form-select" value={form.source} onChange={e=>setForm({...form,source:e.target.value})}>
              <option value="direct">Direct / HireFlow</option><option value="linkedin">LinkedIn</option><option value="naukri">Naukri</option><option value="indeed">Indeed</option><option value="referral">Referral</option><option value="other">Other</option>
            </select>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={()=>setShowApply(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={applyNow} disabled={applying}>{applying?<><span className="spinner-border spinner-border-sm me-2"></span>Submitting...</>:"Submit Application"}</button>
        </div>
      </div></div>
    </div>}
  </div>;
}