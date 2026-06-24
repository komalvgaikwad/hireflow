
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../../components/layout/Sidebar";
import api from "../../api/axios";
import toast from "react-hot-toast";

export default function AdminDash() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get("/admin/dashboard").then(r=>{setData(r.data.data);setLoading(false);}).catch(()=>setLoading(false)); }, []);

  const toggleJob = async id => {
    try { await api.put(`/admin/courses/${id}/toggle`).catch(()=>api.put(`/jobs/${id}`)); window.location.reload(); }
    catch { toast.error("Could not update"); }
  };

  if (loading) return (<div><div className="hf-sidebar"><Sidebar/></div><div className="hf-main"><div className="text-center py-5 mt-5"><div className="spinner-border text-primary"></div></div></div></div>);

  const kpis = [
    {label:"Total Users",          value:data?.total_users||0,          icon:"bi-people",            bg:"#EEF2FF",ic:"var(--primary)"},
    {label:"Total Jobs",           value:data?.total_jobs||0,           icon:"bi-briefcase",         bg:"#fef3c7",ic:"#92400e"},
    {label:"Total Applications",   value:data?.total_applications||0,   icon:"bi-file-earmark-text", bg:"#dbeafe",ic:"#1e40af"},
    {label:"Total Hired",          value:data?.hired_total||0,          icon:"bi-person-check",      bg:"#d1fae5",ic:"#065f46"},
    {label:"Candidates",           value:data?.candidates||0,           icon:"bi-person-circle",     bg:"#f0fdf4",ic:"#065f46"},
    {label:"Recruiters",           value:data?.recruiters||0,           icon:"bi-person-badge",      bg:"#ecfdf5",ic:"#0891b2"},
  ];

  return (
    <div>
      <div className="hf-sidebar"><Sidebar/></div>
      <div className="hf-main">
        <div className="hf-topbar">
          <span className="hf-topbar-title"><i className="bi bi-shield-check me-2"></i>Admin Dashboard</span>
          <Link to="/admin/users" className="btn btn-outline-primary btn-sm"><i className="bi bi-people me-1"></i>Manage Users</Link>
        </div>
        <div className="hf-page">
          <div className="row g-3 mb-4">
            {kpis.map(k=>(
              <div key={k.label} className="col-6 col-lg-2">
                <div className="kpi-card"><div className="d-flex align-items-center gap-2"><div className="kpi-icon" style={{background:k.bg,width:40,height:40}}><i className={`bi ${k.icon}`} style={{color:k.ic,fontSize:"1.1rem"}}></i></div><div><div className="kpi-value" style={{fontSize:"1.4rem"}}>{k.value}</div><div className="kpi-label">{k.label}</div></div></div></div>
              </div>
            ))}
          </div>

          <div className="row g-4">
            <div className="col-lg-6">
              <div className="hf-card p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="fw-bold mb-0">Recent Users</h6>
                  <Link to="/admin/users" className="btn btn-outline-primary btn-sm">View All</Link>
                </div>
                <table className="table table-hover table-sm mb-0">
                  <thead><tr><th>Name</th><th>Role</th><th>Joined</th></tr></thead>
                  <tbody>
                    {data?.recent_users?.map(u=>(
                      <tr key={u.id}>
                        <td><div style={{fontSize:".85rem",fontWeight:600}}>{u.name}</div><div style={{fontSize:".74rem",color:"#94a3b8"}}>{u.email}</div></td>
                        <td><span className={`badge ${u.role==="admin"?"bg-danger":u.role==="hr_manager"?"bg-warning text-dark":u.role==="recruiter"?"bg-info text-dark":"bg-primary"}`} style={{fontSize:".7rem"}}>{u.role.replace("_"," ")}</span></td>
                        <td style={{fontSize:".78rem",color:"#64748b"}}>{new Date(u.created_at).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="hf-card p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="fw-bold mb-0">Recent Jobs</h6>
                  <Link to="/hr/jobs" className="btn btn-outline-primary btn-sm">Manage</Link>
                </div>
                <table className="table table-hover table-sm mb-0">
                  <thead><tr><th>Job</th><th>Posted By</th><th>Apps</th><th>Status</th></tr></thead>
                  <tbody>
                    {data?.recent_jobs?.map(j=>(
                      <tr key={j.id}>
                        <td style={{fontSize:".84rem",maxWidth:140}}><div className="text-truncate fw-semibold">{j.title}</div></td>
                        <td style={{fontSize:".82rem"}}>{j.posted_by?.name}</td>
                        <td style={{fontSize:".82rem"}}>{j.total_applications}</td>
                        <td><span className={`badge ${j.is_published?"bg-success":"bg-secondary"}`} style={{fontSize:".7rem"}}>{j.is_published?"Live":"Draft"}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
