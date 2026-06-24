import { useState, useEffect } from "react";
import Sidebar from "../../components/layout/Sidebar";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";
import toast from "react-hot-toast";
export default function CandidateProfile(){
  const {user}=useAuth(); const [profile,setProfile]=useState({}); const [saving,setSaving]=useState(false); const [uploading,setUploading]=useState(false); const [loading,setLoading]=useState(true);
  useEffect(()=>{api.get("/candidate/profile").then(r=>{const p=r.data.data.candidate_profile||{};setProfile({headline:p.headline||"",summary:p.summary||"",current_company:p.current_company||"",current_role:p.current_role||"",total_experience_years:p.total_experience_years||0,skills:p.skills||"",education:p.education||"",notice_period_days:p.notice_period_days||30,expected_salary:p.expected_salary||"",current_location:p.current_location||"",linkedin_url:p.linkedin_url||"",github_url:p.github_url||"",portfolio_url:p.portfolio_url||"",resume_url:p.resume_url||"",resume_original_name:p.resume_original_name||""});setLoading(false);}).catch(()=>setLoading(false));},[]);
  const save=async()=>{setSaving(true);try{await api.put("/candidate/profile",profile);toast.success("Profile updated!");}catch{toast.error("Save failed");}finally{setSaving(false);}};
  const uploadResume=async e=>{const file=e.target.files[0];if(!file)return;const fd=new FormData();fd.append("resume",file);setUploading(true);try{const r=await api.post("/candidate/resume",fd,{headers:{"Content-Type":"multipart/form-data"}});setProfile(p=>({...p,resume_url:r.data.data.resume_url,resume_original_name:file.name}));toast.success("Resume uploaded!");}catch{toast.error("Upload failed. Max 5MB, PDF/DOC/DOCX only.");}finally{setUploading(false);}};
  if(loading) return <div className="text-center py-5 mt-5"><div className="spinner-border text-primary"></div></div>;
  return <div><div className="hf-sidebar"><Sidebar/></div><div className="hf-main">
    <div className="hf-topbar"><span className="hf-topbar-title"><i className="bi bi-person-circle me-2"></i>My Profile</span><button className="btn btn-primary btn-sm" onClick={save} disabled={saving}>{saving?<><span className="spinner-border spinner-border-sm me-2"></span>Saving...</>:"Save Profile"}</button></div>
    <div className="hf-page"><div className="row g-4">
      <div className="col-lg-8">
        <div className="hf-card p-4 mb-4">
          <h6 className="fw-bold mb-3">Professional Information</h6>
          <div className="row g-3">
            <div className="col-12"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Professional Headline</label><input className="form-control" placeholder="e.g. Senior PHP Developer | Laravel Expert" value={profile.headline} onChange={e=>setProfile(p=>({...p,headline:e.target.value}))}/></div>
            <div className="col-12"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Summary</label><textarea className="form-control" rows={4} value={profile.summary} onChange={e=>setProfile(p=>({...p,summary:e.target.value}))}/></div>
            <div className="col-md-6"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Current Company</label><input className="form-control" value={profile.current_company} onChange={e=>setProfile(p=>({...p,current_company:e.target.value}))}/></div>
            <div className="col-md-6"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Current Role</label><input className="form-control" value={profile.current_role} onChange={e=>setProfile(p=>({...p,current_role:e.target.value}))}/></div>
            <div className="col-md-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Experience (Years)</label><input type="number" className="form-control" min={0} value={profile.total_experience_years} onChange={e=>setProfile(p=>({...p,total_experience_years:e.target.value}))}/></div>
            <div className="col-md-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Notice Period (Days)</label><input type="number" className="form-control" min={0} value={profile.notice_period_days} onChange={e=>setProfile(p=>({...p,notice_period_days:e.target.value}))}/></div>
            <div className="col-md-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Expected Salary (₹/yr)</label><input type="number" className="form-control" value={profile.expected_salary} onChange={e=>setProfile(p=>({...p,expected_salary:e.target.value}))}/></div>
            <div className="col-12"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Location</label><input className="form-control" placeholder="City, State" value={profile.current_location} onChange={e=>setProfile(p=>({...p,current_location:e.target.value}))}/></div>
            <div className="col-12"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Skills (comma separated)</label><input className="form-control" placeholder="PHP, Laravel, MySQL, React.js" value={profile.skills} onChange={e=>setProfile(p=>({...p,skills:e.target.value}))}/></div>
            <div className="col-12"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Education</label><textarea className="form-control" rows={2} value={profile.education} onChange={e=>setProfile(p=>({...p,education:e.target.value}))}/></div>
          </div>
        </div>
        <div className="hf-card p-4">
          <h6 className="fw-bold mb-3">Online Presence</h6>
          <div className="row g-3">
            <div className="col-md-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>LinkedIn</label><input className="form-control" value={profile.linkedin_url} onChange={e=>setProfile(p=>({...p,linkedin_url:e.target.value}))}/></div>
            <div className="col-md-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>GitHub</label><input className="form-control" value={profile.github_url} onChange={e=>setProfile(p=>({...p,github_url:e.target.value}))}/></div>
            <div className="col-md-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Portfolio</label><input className="form-control" value={profile.portfolio_url} onChange={e=>setProfile(p=>({...p,portfolio_url:e.target.value}))}/></div>
          </div>
        </div>
      </div>
      <div className="col-lg-4">
        <div className="hf-card p-4 mb-4">
          <h6 className="fw-bold mb-3"><i className="bi bi-file-earmark-pdf me-2"></i>Resume</h6>
          {profile.resume_url?<div className="mb-3 p-3 rounded-3" style={{background:"#f0fdf4",border:"1px solid #bbf7d0"}}><i className="bi bi-check-circle-fill text-success me-2"></i><span style={{fontSize:".84rem"}}>{profile.resume_original_name||"Resume uploaded"}</span><br/><a href={profile.resume_url} target="_blank" rel="noreferrer" className="btn btn-outline-success btn-sm mt-2"><i className="bi bi-download me-1"></i>View Resume</a></div>:<div className="text-muted mb-3" style={{fontSize:".84rem"}}>No resume uploaded yet.</div>}
          <label className="btn btn-outline-primary btn-sm w-100" style={{cursor:"pointer"}}><input type="file" className="d-none" accept=".pdf,.doc,.docx" onChange={uploadResume} disabled={uploading}/>{uploading?<><span className="spinner-border spinner-border-sm me-2"></span>Uploading...</>:<><i className="bi bi-upload me-1"></i>{profile.resume_url?"Replace":"Upload"} Resume</>}</label>
          <div className="text-muted mt-2" style={{fontSize:".74rem"}}>PDF, DOC, DOCX — Max 5MB</div>
        </div>
        <div className="hf-card p-4">
          <h6 className="fw-bold mb-3">Account</h6>
          <div style={{fontSize:".84rem"}}><div className="mb-2"><i className="bi bi-person me-2 text-muted"></i>{user?.name}</div><div className="mb-2"><i className="bi bi-envelope me-2 text-muted"></i>{user?.email}</div><div className="mb-2"><i className="bi bi-phone me-2 text-muted"></i>{user?.phone||"Not set"}</div></div>
        </div>
      </div>
    </div></div>
  </div></div>;
}