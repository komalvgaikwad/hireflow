import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
export default function Login(){
  const {login,loading}=useAuth(); const navigate=useNavigate();
  const [form,setForm]=useState({email:"",password:""}); const [error,setError]=useState("");
  const handleSubmit=async e=>{e.preventDefault();setError("");try{const u=await login(form.email,form.password);if(u.role==="admin")navigate("/admin");else if(u.role==="candidate")navigate("/dashboard");else navigate("/hr");}catch(err){setError(err.response?.data?.message||"Login failed");}};
  const demoLogin=role=>{const m={admin:"admin@hireflow.com",hr:"hr@hireflow.com",recruiter:"recruiter@hireflow.com",candidate:"candidate@hireflow.com"};setForm({email:m[role],password:"password123"});};
  return <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#0f172a,#2D5BE3)",display:"flex",alignItems:"center",justifyContent:"center"}}>
    <div style={{width:420,background:"#fff",borderRadius:20,padding:40,boxShadow:"0 24px 64px rgba(0,0,0,.2)"}}>
      <div className="text-center mb-4"><div style={{fontSize:"2.2rem",color:"var(--primary)"}}><i className="bi bi-person-badge-fill"></i></div><h4 className="fw-bold mt-1">HireFlow</h4><p className="text-muted" style={{fontSize:".87rem"}}>Recruitment Management Portal</p></div>
      {error&&<div className="alert alert-danger py-2" style={{fontSize:".83rem"}}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="mb-3"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Email</label><input type="email" className="form-control" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></div>
        <div className="mb-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Password</label><input type="password" className="form-control" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required/></div>
        <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold" disabled={loading}>{loading?<><span className="spinner-border spinner-border-sm me-2"></span>Signing in...</>:"Sign In"}</button>
      </form>
      <div className="text-center mt-3" style={{fontSize:".84rem"}}>New candidate? <Link to="/register" style={{color:"var(--primary)",fontWeight:600}}>Register here</Link></div>
      <div className="mt-4 p-3 rounded-3" style={{background:"#f8fafc",fontSize:".76rem"}}>
        <div className="fw-semibold mb-2 text-muted">Quick Demo Login</div>
        <div className="d-flex gap-2 flex-wrap">{[["Admin","admin"],["HR Manager","hr"],["Recruiter","recruiter"],["Candidate","candidate"]].map(([label,role])=><button key={role} className="btn btn-outline-secondary btn-sm" style={{fontSize:".72rem"}} onClick={()=>demoLogin(role)}>{label}</button>)}</div>
        <div className="text-muted mt-1">Password: <code>password123</code></div>
      </div>
    </div>
  </div>;
}