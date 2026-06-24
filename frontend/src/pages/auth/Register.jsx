import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
export default function Register(){
  const {register,loading}=useAuth(); const navigate=useNavigate();
  const [form,setForm]=useState({name:"",email:"",phone:"",password:"",password_confirmation:"",role:"candidate"}); const [error,setError]=useState("");
  const handleSubmit=async e=>{e.preventDefault();setError("");try{const u=await register(form);navigate(u.role==="candidate"?"/dashboard":"/hr");}catch(err){setError(err.response?.data?.message||"Failed");}};
  return <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#0f172a,#2D5BE3)",display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
    <div style={{width:460,background:"#fff",borderRadius:20,padding:40,boxShadow:"0 24px 64px rgba(0,0,0,.2)"}}>
      <div className="text-center mb-4"><div style={{fontSize:"2rem",color:"var(--primary)"}}><i className="bi bi-person-badge-fill"></i></div><h4 className="fw-bold mt-1">Create Account</h4></div>
      {error&&<div className="alert alert-danger py-2" style={{fontSize:".83rem"}}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-12"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Full Name *</label><input className="form-control" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></div>
          <div className="col-md-6"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Email *</label><input type="email" className="form-control" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></div>
          <div className="col-md-6"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Phone</label><input className="form-control" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></div>
          <div className="col-12"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>I am a</label>
            <div className="d-flex gap-3">{[["candidate","Job Seeker","bi-person-circle"],["recruiter","Recruiter","bi-briefcase"]].map(([val,label,icon])=>(
              <label key={val} className={`flex-1 p-3 rounded-3 border ${form.role===val?"border-primary bg-light":""}`} style={{cursor:"pointer",flex:1,fontSize:".82rem"}}>
                <input type="radio" className="d-none" name="role" value={val} checked={form.role===val} onChange={()=>setForm({...form,role:val})}/><i className={`bi ${icon} me-2`}></i><strong>{label}</strong>
              </label>))}
            </div>
          </div>
          <div className="col-md-6"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Password *</label><input type="password" className="form-control" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required minLength={6}/></div>
          <div className="col-md-6"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Confirm Password *</label><input type="password" className="form-control" value={form.password_confirmation} onChange={e=>setForm({...form,password_confirmation:e.target.value})} required/></div>
        </div>
        <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold mt-4" disabled={loading}>{loading?<><span className="spinner-border spinner-border-sm me-2"></span>Creating...</>:"Create Account"}</button>
      </form>
      <div className="text-center mt-3" style={{fontSize:".84rem"}}>Already have an account? <Link to="/login" style={{color:"var(--primary)",fontWeight:600}}>Sign in</Link></div>
    </div>
  </div>;
}