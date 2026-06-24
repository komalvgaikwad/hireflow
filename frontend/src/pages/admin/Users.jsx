
import { useState, useEffect } from "react";
import Sidebar from "../../components/layout/Sidebar";
import api from "../../api/axios";
import toast from "react-hot-toast";

export default function AdminUsers() {
  const [users,  setUsers]  = useState([]);
  const [meta,   setMeta]   = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [role,   setRole]   = useState("");
  const [page,   setPage]   = useState(1);
  const [editing, setEditing] = useState(null);

  const load = () => {
    setLoading(true);
    const params = {page};
    if (search) params.search = search;
    if (role)   params.role   = role;
    api.get("/admin/users",{params}).then(r=>{setUsers(r.data.data);setMeta(r.data.meta||{});setLoading(false);}).catch(()=>setLoading(false));
  };
  useEffect(()=>{ load(); },[search,role,page]);

  const updateUser = async () => {
    try { await api.put(`/admin/users/${editing.id}`,{role:editing.role,is_active:editing.is_active}); toast.success("User updated"); setEditing(null); load(); }
    catch { toast.error("Failed"); }
  };

  const deleteUser = async id => {
    if (!window.confirm("Delete this user permanently?")) return;
    try { await api.delete(`/admin/users/${id}`); toast.success("User deleted"); load(); }
    catch { toast.error("Cannot delete"); }
  };

  const roleBadge = r => {
    const map = {admin:"bg-danger",hr_manager:"bg-warning text-dark",recruiter:"bg-info text-dark",candidate:"bg-primary"};
    return <span className={`badge ${map[r]||"bg-secondary"}`} style={{fontSize:".7rem"}}>{r.replace("_"," ")}</span>;
  };

  return (
    <div>
      <div className="hf-sidebar"><Sidebar/></div>
      <div className="hf-main">
        <div className="hf-topbar">
          <span className="hf-topbar-title"><i className="bi bi-people me-2"></i>User Management</span>
          <div className="text-muted" style={{fontSize:".82rem"}}>{meta.total||0} users</div>
        </div>
        <div className="hf-page">
          <div className="hf-card p-3 mb-4">
            <div className="row g-2">
              <div className="col-md-5"><div className="input-group input-group-sm"><span className="input-group-text"><i className="bi bi-search"></i></span><input className="form-control" placeholder="Name or email..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/></div></div>
              <div className="col-md-3"><select className="form-select form-select-sm" value={role} onChange={e=>{setRole(e.target.value);setPage(1);}}><option value="">All Roles</option><option value="candidate">Candidate</option><option value="recruiter">Recruiter</option><option value="hr_manager">HR Manager</option><option value="admin">Admin</option></select></div>
              <div className="col-md-2"><button className="btn btn-outline-secondary btn-sm w-100" onClick={()=>{setSearch("");setRole("");setPage(1);}}>Reset</button></div>
            </div>
          </div>

          {loading ? <div className="text-center py-5"><div className="spinner-border text-primary"></div></div> : (
            <div className="hf-card">
              <table className="table table-hover mb-0">
                <thead><tr><th>User</th><th>Role</th><th>Status</th><th>Phone</th><th>Joined</th><th>Actions</th></tr></thead>
                <tbody>
                  {users.map(u=>(
                    <tr key={u.id}>
                      <td><div className="d-flex align-items-center gap-2">
                        <div className="rounded-circle d-flex align-items-center justify-content-center" style={{width:32,height:32,background:"var(--primary)",color:"#fff",fontSize:".75rem",fontWeight:700,flexShrink:0}}>{u.name?.[0]}</div>
                        <div><div className="fw-semibold" style={{fontSize:".86rem"}}>{u.name}</div><div style={{fontSize:".74rem",color:"#94a3b8"}}>{u.email}</div></div>
                      </div></td>
                      <td>{roleBadge(u.role)}</td>
                      <td><span className={`badge ${u.is_active?"bg-success":"bg-secondary"}`} style={{fontSize:".7rem"}}>{u.is_active?"Active":"Inactive"}</span></td>
                      <td style={{fontSize:".82rem",color:"#64748b"}}>{u.phone||"—"}</td>
                      <td style={{fontSize:".78rem",color:"#64748b"}}>{new Date(u.created_at).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}</td>
                      <td>
                        <div className="d-flex gap-1">
                          <button className="btn btn-sm btn-outline-primary" onClick={()=>setEditing({...u})} title="Edit"><i className="bi bi-pencil"></i></button>
                          <button className="btn btn-sm btn-outline-danger" onClick={()=>deleteUser(u.id)} title="Delete"><i className="bi bi-trash"></i></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {users.length===0&&<tr><td colSpan="6" className="text-center text-muted py-4">No users found.</td></tr>}
                </tbody>
              </table>
              {meta.last_page>1&&<div className="d-flex justify-content-center gap-2 p-3">{Array.from({length:meta.last_page},(_,i)=>i+1).map(p=><button key={p} className={`btn btn-sm ${meta.current_page===p?"btn-primary":"btn-outline-secondary"}`} onClick={()=>setPage(p)}>{p}</button>)}</div>}
            </div>
          )}
        </div>
      </div>

      {editing && (
        <div className="modal fade show d-block" tabIndex="-1" style={{background:"rgba(0,0,0,.5)"}}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header"><h5 className="modal-title fw-bold">Edit User — {editing.name}</h5><button className="btn-close" onClick={()=>setEditing(null)}></button></div>
              <div className="modal-body">
                <div className="mb-3"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Role</label>
                  <select className="form-select" value={editing.role} onChange={e=>setEditing(x=>({...x,role:e.target.value}))}>
                    <option value="candidate">Candidate</option>
                    <option value="recruiter">Recruiter</option>
                    <option value="hr_manager">HR Manager</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="mb-3"><label className="form-label fw-semibold" style={{fontSize:".84rem"}}>Account Status</label>
                  <select className="form-select" value={editing.is_active?"1":"0"} onChange={e=>setEditing(x=>({...x,is_active:e.target.value==="1"}))}>
                    <option value="1">Active</option>
                    <option value="0">Inactive / Suspended</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={()=>setEditing(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={updateUser}>Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
