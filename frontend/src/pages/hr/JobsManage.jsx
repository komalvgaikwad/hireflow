
import { useState, useEffect } from "react";
import Sidebar from "../../components/layout/Sidebar";
import api from "../../api/axios";
import toast from "react-hot-toast";

const typeLabel = t=>({full_time:"Full Time",part_time:"Part Time",contract:"Contract",internship:"Internship",remote:"Remote"}[t]||t);

export default function JobsManage() {
  const [jobs, setJobs]             = useState([]);
  const [categories, setCategories] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showModal, setShowModal]   = useState(false);
  const [editJob, setEditJob]       = useState(null);
  const [saving, setSaving]         = useState(false);
  const [form, setForm] = useState({title:"",description:"",skills_required:"",type:"full_time",experience_min:0,experience_max:3,salary_min:"",salary_max:"",location:"",vacancies:1,department_id:"",category_id:"",application_deadline:"",requirements:[],responsibilities:[]});

  const load = () => {
    setLoading(true);
    api.get("/jobs?per_page=50").then(r=>{setJobs(r.data.data);setLoading(false);}).catch(()=>setLoading(false));
  };
  useEffect(()=>{
    load();
    api.get("/job-categories").then(r=>setCategories(r.data.data));
    api.get("/departments").then(r=>setDepartments(r.data.data));
  },[]);

  const openCreate = () => {
    setEditJob(null);
    setForm({title:"",description:"",skills_required:"",type:"full_time",experience_min:0,experience_max:3,salary_min:"",salary_max:"",location:"",vacancies:1,department_id:"",category_id:"",application_deadline:"",requirements:[],responsibilities:[]});
    setShowModal(true);
  };

  const openEdit = j => {
    setEditJob(j);
    setForm({title:j.title||"",description:j.description||"",skills_required:j.skills_required||"",type:j.type||"full_time",experience_min:j.experience_min||0,experience_max:j.experience_max||3,salary_min:j.salary_min||"",salary_max:j.salary_max||"",location:j.location||"",vacancies:j.vacancies||1,department_id:j.department_id||"",category_id:j.category_id||"",application_deadline:j.application_deadline||"",requirements:j.requirements||[],responsibilities:j.responsibilities||[]});
    setShowModal(true);
  };

  const save = async () => {
    if (!form.title) { toast.error("Title is required"); return; }
    setSaving(true);
    try {
      if (editJob) await api.put(`/jobs/${editJob.id}`, form);
      else         await api.post("/jobs", form);
      toast.success(editJob ? "Job updated!" : "Job created!"); setShowModal(false); load();
    } catch(err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setSaving(false); }
  };

  const togglePublish = async j => {
    try { await api.post(`/jobs/${j.id}/publish`); toast.success(j.is_published?"Unpublished":"Published!"); load(); }
    catch { toast.error("Could not update"); }
  };

  const deleteJob = async id => {
    if (!window.confirm("Delete this job?")) return;
    try { await api.delete(`/jobs/${id}`); toast.success("Deleted"); load(); }
    catch { toast.error("Cannot delete"); }
  };

  const addItem    = f  => setForm(v=>({...v,[f]:[...(v[f]||[]),""] }));
  const updItem    = (f,i,val) => setForm(v=>({...v,[f]:v[f].map((x,idx)=>idx===i?val:x)}));
  const removeItem = (f,i) => setForm(v=>({...v,[f]:v[f].filter((_,idx)=>idx!==i)}));

  return (
    <div>
      <div className="hf-sidebar"><Sidebar/></div>
      <div className="hf-main">
        <div className="hf-topbar">
          <span className="hf-topbar-title"><i className="bi bi-briefcase me-2"></i>Job Postings</span>
          <button className="btn btn-primary btn-sm" onClick={openCreate}><i className="bi bi-plus me-1"></i>Post New Job</button>
        </div>
        <div className="hf-page">
          {loading ? <div className="text-center py-5"><div className="spinner-border text-primary"></div></div> : (
            <div className="hf-card">
              <table className="table table-hover mb-0">
                <thead><tr><th>Job Title</th><th>Type</th><th>Location</th><th>Applications</th><th>Vacancies</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {jobs.map(j=>(
                    <tr key={j.id}>
                      <td><div className="fw-semibold" style={{fontSize:".88rem"}}>{j.title}</div><div style={{fontSize:".75rem",color:"#94a3b8"}}>{j.department?.name} · {j.category?.name}</div></td>
                      <td><span className="badge" style={{background:"var(--primary-light)",color:"var(--primary)",fontSize:".72rem"}}>{typeLabel(j.type)}</span></td>
                      <td style={{fontSize:".85rem"}}>{j.location}</td>
                      <td style={{fontSize:".88rem"}}>{j.total_applications}</td>
                      <td style={{fontSize:".88rem"}}>{j.vacancies}</td>
                      <td><span className={`badge ${j.is_published?"bg-success":"bg-secondary"}`} style={{fontSize:".72rem"}}>{j.is_published?"Published":"Draft"}</span></td>
                      <td>
                        <div className="d-flex gap-1">
                          <button className="btn btn-sm btn-outline-primary" onClick={()=>openEdit(j)}><i className="bi bi-pencil"></i></button>
                          <button className={`btn btn-sm ${j.is_published?"btn-outline-warning":"btn-outline-success"}`} onClick={()=>togglePublish(j)}><i className={`bi ${j.is_published?"bi-eye-slash":"bi-broadcast"}`}></i></button>
                          <button className="btn btn-sm btn-outline-danger" onClick={()=>deleteJob(j.id)}><i className="bi bi-trash"></i></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {jobs.length===0&&<tr><td colSpan="7" className="text-center text-muted py-4">No jobs yet. Post your first job!</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{background:"rgba(0,0,0,.5)",overflowY:"auto"}}>
          <div className="modal-dialog modal-xl" style={{marginTop:20}}>
            <div className="modal-content">
              <div className="modal-header"><h5 className="modal-title fw-bold">{editJob?"Edit Job":"Post New Job"}</h5><button className="btn-close" onClick={()=>setShowModal(false)}></button></div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-md-8"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Job Title *</label><input className="form-control" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}/></div>
                  <div className="col-md-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Job Type</label><select className="form-select" value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}><option value="full_time">Full Time</option><option value="part_time">Part Time</option><option value="contract">Contract</option><option value="internship">Internship</option><option value="remote">Remote</option></select></div>
                  <div className="col-md-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Department</label><select className="form-select" value={form.department_id} onChange={e=>setForm(f=>({...f,department_id:e.target.value}))}><option value="">Select</option>{departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
                  <div className="col-md-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Category</label><select className="form-select" value={form.category_id} onChange={e=>setForm(f=>({...f,category_id:e.target.value}))}><option value="">Select</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                  <div className="col-md-4"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Location</label><input className="form-control" value={form.location} onChange={e=>setForm(f=>({...f,location:e.target.value}))} placeholder="City, State"/></div>
                  <div className="col-md-2"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Exp Min</label><input type="number" className="form-control" min={0} value={form.experience_min} onChange={e=>setForm(f=>({...f,experience_min:+e.target.value}))}/></div>
                  <div className="col-md-2"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Exp Max</label><input type="number" className="form-control" min={0} value={form.experience_max} onChange={e=>setForm(f=>({...f,experience_max:+e.target.value}))}/></div>
                  <div className="col-md-2"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Salary Min (₹)</label><input type="number" className="form-control" value={form.salary_min} onChange={e=>setForm(f=>({...f,salary_min:e.target.value}))}/></div>
                  <div className="col-md-2"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Salary Max (₹)</label><input type="number" className="form-control" value={form.salary_max} onChange={e=>setForm(f=>({...f,salary_max:e.target.value}))}/></div>
                  <div className="col-md-2"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Vacancies</label><input type="number" className="form-control" min={1} value={form.vacancies} onChange={e=>setForm(f=>({...f,vacancies:+e.target.value}))}/></div>
                  <div className="col-md-2"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Deadline</label><input type="date" className="form-control" value={form.application_deadline} onChange={e=>setForm(f=>({...f,application_deadline:e.target.value}))}/></div>
                  <div className="col-12"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Skills (comma separated)</label><input className="form-control" value={form.skills_required} onChange={e=>setForm(f=>({...f,skills_required:e.target.value}))} placeholder="PHP, Laravel, MySQL, React.js"/></div>
                  <div className="col-12"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Description</label><textarea className="form-control" rows={4} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))}/></div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Requirements</label>
                    {form.requirements?.map((r,i)=><div key={i} className="d-flex gap-2 mb-2"><input className="form-control form-control-sm" value={r} onChange={e=>updItem("requirements",i,e.target.value)} placeholder={`Requirement ${i+1}`}/><button className="btn btn-sm btn-outline-danger" onClick={()=>removeItem("requirements",i)}><i className="bi bi-x"></i></button></div>)}
                    <button className="btn btn-sm btn-outline-primary" onClick={()=>addItem("requirements")}><i className="bi bi-plus me-1"></i>Add</button>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Responsibilities</label>
                    {form.responsibilities?.map((r,i)=><div key={i} className="d-flex gap-2 mb-2"><input className="form-control form-control-sm" value={r} onChange={e=>updItem("responsibilities",i,e.target.value)} placeholder={`Responsibility ${i+1}`}/><button className="btn btn-sm btn-outline-danger" onClick={()=>removeItem("responsibilities",i)}><i className="bi bi-x"></i></button></div>)}
                    <button className="btn btn-sm btn-outline-primary" onClick={()=>addItem("responsibilities")}><i className="bi bi-plus me-1"></i>Add</button>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={()=>setShowModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={save} disabled={saving}>{saving?<><span className="spinner-border spinner-border-sm me-2"></span>Saving...</>:"Save Job"}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
