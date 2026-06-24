import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../../components/layout/Sidebar";
import { Bar, Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from "chart.js";
import api from "../../api/axios";
ChartJS.register(CategoryScale,LinearScale,BarElement,ArcElement,Title,Tooltip,Legend);
const stageLabel=s=>({applied:"Applied",screening:"Screening",phone_screen:"Phone Screen",technical:"Technical",interview:"Interview",hr_round:"HR Round",offer:"Offer",hired:"Hired",rejected:"Rejected",withdrawn:"Withdrawn"}[s]||s);
export default function HRDash(){
  const [data,setData]=useState(null); const [loading,setLoading]=useState(true);
  useEffect(()=>{api.get("/dashboard").then(r=>{setData(r.data.data);setLoading(false);}).catch(()=>setLoading(false));},[]);
  if(loading) return <div className="text-center py-5 mt-5"><div className="spinner-border text-primary"></div></div>;
  const kpis=[{label:"Total Jobs",value:data?.total_jobs||0,icon:"bi-briefcase",bg:"#EEF2FF",ic:"var(--primary)"},{label:"Applications",value:data?.total_applications||0,icon:"bi-file-earmark-text",bg:"#fef3c7",ic:"#92400e"},{label:"Hired This Month",value:data?.hired_this_month||0,icon:"bi-person-check",bg:"#d1fae5",ic:"#065f46"},{label:"Interviews Today",value:data?.interviews_today||0,icon:"bi-calendar-check",bg:"#dbeafe",ic:"#1e40af"},{label:"Pending Offers",value:data?.pending_offers||0,icon:"bi-envelope-open",bg:"#fce7f3",ic:"#9d174d"},{label:"Published Jobs",value:data?.published_jobs||0,icon:"bi-broadcast",bg:"#ecfdf5",ic:"#065f46"}];
  const pipelineChart={labels:Object.keys(data?.pipeline_stats||{}).map(s=>stageLabel(s)),datasets:[{data:Object.values(data?.pipeline_stats||{}),backgroundColor:["#94a3b8","#f59e0b","#60a5fa","#a78bfa","#34d399","#f472b6","#22d3ee","#4ade80","#f87171","#cbd5e1"],borderWidth:0}]};
  const sourceChart={labels:Object.keys(data?.source_stats||{}).map(s=>s.replace("_"," ").toUpperCase()),datasets:[{label:"Applications",data:Object.values(data?.source_stats||{}),backgroundColor:"var(--primary)",borderRadius:6}]};
  return <div><div className="hf-sidebar"><Sidebar/></div><div className="hf-main">
    <div className="hf-topbar"><span className="hf-topbar-title"><i className="bi bi-speedometer2 me-2"></i>HR Dashboard</span><div className="d-flex gap-2"><Link to="/hr/jobs" className="btn btn-primary btn-sm"><i className="bi bi-plus me-1"></i>Post Job</Link><Link to="/hr/pipeline" className="btn btn-outline-primary btn-sm"><i className="bi bi-funnel me-1"></i>Pipeline</Link></div></div>
    <div className="hf-page">
      <div className="row g-3 mb-4">{kpis.map(k=><div key={k.label} className="col-6 col-lg-2"><div className="kpi-card"><div className="d-flex align-items-center gap-2"><div className="kpi-icon" style={{background:k.bg,width:40,height:40}}><i className={`bi ${k.icon}`} style={{color:k.ic,fontSize:"1.1rem"}}></i></div><div><div className="kpi-value" style={{fontSize:"1.4rem"}}>{k.value}</div><div className="kpi-label">{k.label}</div></div></div></div></div>)}</div>
      <div className="row g-4 mb-4">
        <div className="col-lg-5"><div className="hf-card p-4"><h6 className="fw-bold mb-3"><i className="bi bi-pie-chart me-2"></i>Pipeline Distribution</h6>{data?.pipeline_stats&&Object.keys(data.pipeline_stats).length>0?<Doughnut data={pipelineChart} options={{responsive:true,plugins:{legend:{position:"right",labels:{font:{size:11}}}}}}/>:<p className="text-muted text-center py-4">No data yet.</p>}</div></div>
        <div className="col-lg-7"><div className="hf-card p-4"><h6 className="fw-bold mb-3"><i className="bi bi-bar-chart me-2"></i>Applications by Source</h6>{data?.source_stats&&Object.keys(data.source_stats).length>0?<Bar data={sourceChart} options={{responsive:true,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true}}}}/>:<p className="text-muted text-center py-4">No data yet.</p>}</div></div>
      </div>
      <div className="row g-4">
        <div className="col-lg-7"><div className="hf-card p-4"><div className="d-flex justify-content-between align-items-center mb-3"><h6 className="fw-bold mb-0">Recent Applications</h6><Link to="/hr/pipeline" className="btn btn-outline-primary btn-sm">View Pipeline</Link></div>
          <table className="table table-hover table-sm mb-0"><thead><tr><th>Candidate</th><th>Job</th><th>Stage</th><th>Date</th></tr></thead><tbody>
            {data?.recent_applications?.map(a=><tr key={a.id} style={{cursor:"pointer"}} onClick={()=>window.location.href=`/hr/applications/${a.id}`}><td><div style={{fontSize:".85rem",fontWeight:600}}>{a.candidate?.name}</div><div style={{fontSize:".74rem",color:"#94a3b8"}}>{a.candidate?.email}</div></td><td style={{fontSize:".83rem"}}>{a.job?.title}</td><td><span className={`stage-badge stage-${a.stage}`}>{stageLabel(a.stage)}</span></td><td style={{fontSize:".78rem",color:"#64748b"}}>{new Date(a.applied_at).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</td></tr>)}
          </tbody></table>
        </div></div>
        <div className="col-lg-5"><div className="hf-card p-4"><div className="d-flex justify-content-between align-items-center mb-3"><h6 className="fw-bold mb-0">Upcoming Interviews</h6><Link to="/hr/interviews" className="btn btn-outline-primary btn-sm">All</Link></div>
          {data?.upcoming_interviews?.map(i=><div key={i.id} className="mb-3 p-3 rounded-3" style={{background:"#f8fafc"}}><div className="fw-semibold" style={{fontSize:".86rem"}}>{i.candidate?.name}</div><div className="text-muted" style={{fontSize:".78rem"}}>{i.job?.title} · {i.round_name}</div><div className="text-primary mt-1" style={{fontSize:".78rem"}}><i className="bi bi-calendar me-1"></i>{new Date(i.scheduled_at).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</div>{i.interviewer&&<div style={{fontSize:".74rem",color:"#64748b"}}>Interviewer: {i.interviewer?.name}</div>}</div>)}
          {data?.upcoming_interviews?.length===0&&<p className="text-muted" style={{fontSize:".85rem"}}>No upcoming interviews.</p>}
        </div></div>
      </div>
    </div>
  </div></div>;
}