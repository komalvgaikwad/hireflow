import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import api from "../api/axios";
export default function Jobs(){
  const [jobs,setJobs]=useState([]); const [meta,setMeta]=useState({}); const [categories,setCategories]=useState([]); const [departments,setDepartments]=useState([]); const [loading,setLoading]=useState(true);
  const [params,setParams]=useSearchParams();
  const f=k=>params.get(k)||"";
  const set=(k,v)=>{const p=new URLSearchParams(params);v?p.set(k,v):p.delete(k);p.delete("page");setParams(p);};
  useEffect(()=>{setLoading(true);api.get("/jobs",{params:Object.fromEntries(params)}).then(r=>{setJobs(r.data.data);setMeta(r.data.meta||{});setLoading(false);}).catch(()=>setLoading(false));},[params.toString()]);
  useEffect(()=>{api.get("/job-categories").then(r=>setCategories(r.data.data));api.get("/departments").then(r=>setDepartments(r.data.data));},[]);
  const tl=t=>({full_time:"Full Time",part_time:"Part Time",contract:"Contract",internship:"Internship",remote:"Remote"}[t]||t);
  return <div>
    <Navbar/>
    <div style={{background:"linear-gradient(135deg,#0f172a,#2D5BE3)",padding:"40px 0"}}>
      <div className="container text-white text-center"><h2 className="fw-bold mb-3">Find Your Perfect Job</h2>
        <div className="row justify-content-center"><div className="col-md-6"><div className="input-group"><input className="form-control form-control-lg" placeholder="Search jobs, skills, location..." value={f("search")} onChange={e=>set("search",e.target.value)}/><span className="input-group-text"><i className="bi bi-search"></i></span></div></div></div>
      </div>
    </div>
    <div className="container py-5"><div className="row g-4">
      <div className="col-lg-3">
        <div className="hf-card p-4">
          <h6 className="fw-bold mb-3">Filters</h6>
          <div className="mb-4"><div className="fw-semibold mb-2" style={{fontSize:".84rem"}}>Job Type</div>
            {["full_time","part_time","contract","internship","remote"].map(t=><div key={t} className="form-check"><input className="form-check-input" type="radio" name="type" checked={f("type")===t} onChange={()=>set("type",t)}/><label className="form-check-label" style={{fontSize:".84rem",textTransform:"capitalize"}}>{t.replace("_"," ")}</label></div>)}
            {f("type")&&<button className="btn btn-link btn-sm p-0 mt-1" onClick={()=>set("type","")}>Clear</button>}
          </div>
          <div className="mb-4"><div className="fw-semibold mb-2" style={{fontSize:".84rem"}}>Department</div>
            {departments.map(d=><div key={d.id} className="form-check"><input className="form-check-input" type="radio" name="dept" checked={f("department_id")==d.id} onChange={()=>set("department_id",d.id)}/><label className="form-check-label" style={{fontSize:".84rem"}}>{d.name}</label></div>)}
            {f("department_id")&&<button className="btn btn-link btn-sm p-0 mt-1" onClick={()=>set("department_id","")}>Clear</button>}
          </div>
          <div className="form-check mb-4"><input className="form-check-input" type="checkbox" id="fresher" checked={f("fresher")==="true"} onChange={e=>set("fresher",e.target.checked?"true":"")}/><label className="form-check-label" htmlFor="fresher" style={{fontSize:".84rem"}}>Fresher / 0 exp</label></div>
          <button className="btn btn-outline-secondary btn-sm w-100" onClick={()=>setParams({})}>Reset All</button>
        </div>
      </div>
      <div className="col-lg-9">
        <div className="d-flex justify-content-between align-items-center mb-3"><div style={{fontSize:".88rem",color:"#64748b"}}>{meta.total||0} jobs found</div></div>
        {loading?<div className="text-center py-5"><div className="spinner-border text-primary"></div></div>:
         jobs.length===0?<div className="text-center py-5 text-muted"><i className="bi bi-search d-block mb-3" style={{fontSize:"3rem"}}></i>No jobs found.</div>:
         jobs.map(j=><div key={j.id} className="job-card mb-3">
           <div className="d-flex justify-content-between flex-wrap gap-2">
             <div className="flex-1">
               <h6 className="fw-bold mb-1">{j.title}</h6>
               <div className="text-muted mb-2" style={{fontSize:".82rem"}}><i className="bi bi-geo-alt me-1"></i>{j.location}{j.department&&<span className="ms-3"><i className="bi bi-building me-1"></i>{j.department?.name}</span>}</div>
               <div className="d-flex flex-wrap gap-2 mb-2" style={{fontSize:".78rem"}}>
                 <span className="badge" style={{background:"var(--primary-light)",color:"var(--primary)"}}>{tl(j.type)}</span>
                 <span className="text-muted"><i className="bi bi-briefcase me-1"></i>{j.experience_min}–{j.experience_max} yrs</span>
                 {j.salary_min&&<span className="text-muted"><i className="bi bi-currency-rupee me-1"></i>{(j.salary_min/100000).toFixed(0)}–{(j.salary_max/100000).toFixed(0)}L</span>}
               </div>
               <div className="d-flex flex-wrap gap-1">{(j.skills_required||"").split(",").slice(0,5).map(s=><span key={s} className="badge" style={{background:"#f1f5f9",color:"#475569",fontSize:".7rem"}}>{s.trim()}</span>)}</div>
             </div>
             <div className="text-end">
               {j.application_deadline&&<div className="text-muted mb-2" style={{fontSize:".76rem"}}>Deadline: {new Date(j.application_deadline).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</div>}
               <Link to={`/jobs/${j.slug}`} className="btn btn-primary btn-sm">View Details</Link>
             </div>
           </div>
         </div>)}
        {meta.last_page>1&&<div className="d-flex justify-content-center gap-2 mt-3">{Array.from({length:meta.last_page},(_,i)=>i+1).map(p=><button key={p} className={`btn btn-sm ${meta.current_page===p?"btn-primary":"btn-outline-secondary"}`} onClick={()=>set("page",p)}>{p}</button>)}</div>}
      </div>
    </div></div>
  </div>;
}