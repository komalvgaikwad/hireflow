import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import api from "../api/axios";
export default function Home(){
  const [jobs,setJobs]=useState([]); const [cats,setCats]=useState([]); const [loading,setLoading]=useState(true);
  useEffect(()=>{Promise.all([api.get("/jobs?sort=newest"),api.get("/job-categories")]).then(([j,c])=>{setJobs(j.data.data.slice(0,6));setCats(c.data.data);setLoading(false);}).catch(()=>setLoading(false));},[]);
  const tl=t=>({full_time:"Full Time",part_time:"Part Time",contract:"Contract",internship:"Internship",remote:"Remote"}[t]||t);
  return <div>
    <Navbar/>
    <section className="hero-section d-flex align-items-center text-white px-4 py-5">
      <div className="container"><div className="col-lg-7">
        <span className="badge bg-warning text-dark mb-3">🚀 {jobs.length}+ Active Openings</span>
        <h1 className="fw-bold display-5 mb-4" style={{lineHeight:1.15}}>Find Your Next<br/><span style={{color:"#F59E0B"}}>Dream Job.</span></h1>
        <p style={{fontSize:"1.05rem",opacity:.85,maxWidth:500}}>Connect with top companies. Track every step from application to offer letter.</p>
        <div className="d-flex gap-3 mt-4 flex-wrap">
          <Link to="/jobs" className="btn btn-warning fw-semibold px-4 py-2">Browse Jobs</Link>
          <Link to="/register" className="btn btn-outline-light fw-semibold px-4 py-2">Register Free</Link>
        </div>
      </div></div>
    </section>
    <section className="py-5 bg-white">
      <div className="container">
        <h2 className="section-title mb-4">Browse by Category</h2>
        <div className="row g-3">{cats.map(c=><div key={c.id} className="col-6 col-md-4 col-lg-3"><Link to={`/jobs?category_id=${c.id}`} className="text-decoration-none"><div className="hf-card p-3 text-center h-100"><i className={`bi ${c.icon} d-block mb-2`} style={{fontSize:"1.8rem",color:"var(--primary)"}}></i><div style={{fontSize:".85rem",fontWeight:600,color:"#0f172a"}}>{c.name}</div><div style={{fontSize:".73rem",color:"#64748b"}}>{c.jobs_count} jobs</div></div></Link></div>)}</div>
      </div>
    </section>
    <section className="py-5">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4"><h2 className="section-title mb-0">Latest Openings</h2><Link to="/jobs" className="btn btn-outline-primary btn-sm">View All</Link></div>
        {loading?<div className="text-center py-4"><div className="spinner-border text-primary"></div></div>:
        <div className="row g-3">{jobs.map(j=><div key={j.id} className="col-md-6 col-lg-4"><div className="job-card h-100">
          <div className="d-flex justify-content-between mb-2"><span className="badge" style={{background:"var(--primary-light)",color:"var(--primary)",fontSize:".72rem"}}>{tl(j.type)}</span></div>
          <h6 className="fw-bold mb-1">{j.title}</h6>
          <div className="text-muted mb-2" style={{fontSize:".8rem"}}><i className="bi bi-geo-alt me-1"></i>{j.location}</div>
          <div className="d-flex flex-wrap gap-1 mb-3">{(j.skills_required||"").split(",").slice(0,4).map(s=><span key={s} className="badge" style={{background:"#f1f5f9",color:"#475569",fontSize:".7rem"}}>{s.trim()}</span>)}</div>
          <Link to={`/jobs/${j.slug}`} className="btn btn-outline-primary btn-sm w-100">View & Apply</Link>
        </div></div>)}</div>}
      </div>
    </section>
    <section className="py-5" style={{background:"linear-gradient(135deg,var(--primary-dark),var(--primary))"}}>
      <div className="container text-center text-white"><h2 className="fw-bold mb-3">Ready to Hire Great Talent?</h2><p style={{opacity:.85}}>Post jobs, manage applications, and find your next star employee.</p><Link to="/register" className="btn btn-warning fw-semibold px-5 py-2 mt-2">Get Started Free</Link></div>
    </section>
    <footer className="bg-dark text-white py-4 text-center" style={{fontSize:".82rem",opacity:.8}}>© {new Date().getFullYear()} HireFlow. Built with Laravel + React.js</footer>
  </div>;
}