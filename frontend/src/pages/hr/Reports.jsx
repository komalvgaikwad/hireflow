
import { useState, useEffect } from "react";
import Sidebar from "../../components/layout/Sidebar";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Title, Tooltip, Legend } from "chart.js";
import api from "../../api/axios";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Title, Tooltip, Legend);

export default function Reports() {
  const [overview,  setOverview]  = useState(null);
  const [pipeline,  setPipeline]  = useState(null);
  const [source,    setSource]    = useState(null);
  const [tth,       setTth]       = useState(null);
  const [recruiter, setRecruiter] = useState(null);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/reports/overview"),
      api.get("/reports/pipeline"),
      api.get("/reports/source"),
      api.get("/reports/time-to-hire"),
      api.get("/reports/recruiter-performance"),
    ]).then(([o,p,s,t,r]) => {
      setOverview(o.data.data);
      setPipeline(p.data.data);
      setSource(s.data.data);
      setTth(t.data.data);
      setRecruiter(r.data.data);
      setLoading(false);
    }).catch(()=>setLoading(false));
  },[]);

  if (loading) return (<div><div className="hf-sidebar"><Sidebar/></div><div className="hf-main"><div className="text-center py-5 mt-5"><div className="spinner-border text-primary"></div></div></div></div>);

  const chartOpts = {responsive:true,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true}}};

  const pipelineChart = {
    labels: pipeline?.stages?.map(s=>s.label)||[],
    datasets:[{data:pipeline?.stages?.map(s=>s.count)||[],backgroundColor:["#94a3b8","#f59e0b","#60a5fa","#a78bfa","#34d399","#f472b6","#22d3ee","#4ade80","#f87171","#cbd5e1"],borderWidth:0}]
  };

  const sourceChart = {
    labels: source?.map(s=>s.source.replace("_"," ").toUpperCase())||[],
    datasets:[{label:"Applications",data:source?.map(s=>s.total)||[],backgroundColor:"var(--primary)",borderRadius:6},
              {label:"Hired",data:source?.map(s=>s.hired)||[],backgroundColor:"#10b981",borderRadius:6}]
  };

  const monthlyChart = {
    labels: overview?.monthly_applications?.map(m=>m.month)||[],
    datasets:[{label:"Applications",data:overview?.monthly_applications?.map(m=>m.count)||[],borderColor:"var(--primary)",backgroundColor:"rgba(45,91,227,.1)",fill:true,tension:.4}]
  };

  const convRate = pipeline?.conversion_rate||0;

  return (
    <div>
      <div className="hf-sidebar"><Sidebar/></div>
      <div className="hf-main">
        <div className="hf-topbar"><span className="hf-topbar-title"><i className="bi bi-bar-chart-line me-2"></i>Reports & Analytics</span></div>
        <div className="hf-page">
          {/* Overview KPIs */}
          <div className="row g-3 mb-4">
            {[
              {label:"Total Applications",value:overview?.total_applications||0,icon:"bi-file-earmark-text",bg:"#EEF2FF",ic:"var(--primary)"},
              {label:"Total Hired",value:overview?.total_hired||0,icon:"bi-person-check-fill",bg:"#d1fae5",ic:"#065f46"},
              {label:"Rejection Rate",value:`${overview?.total_applications?(Math.round((overview.total_rejected/overview.total_applications)*100)):0}%`,icon:"bi-person-x",bg:"#fee2e2",ic:"#991b1b"},
              {label:"Offers Accepted",value:overview?.offers_accepted||0,icon:"bi-envelope-check",bg:"#fef3c7",ic:"#92400e"},
              {label:"Conversion Rate",value:`${convRate}%`,icon:"bi-graph-up-arrow",bg:"#ecfdf5",ic:"#065f46"},
              {label:"Avg Time to Hire",value:`${tth?.overall_avg_days||0}d`,icon:"bi-clock-history",bg:"#dbeafe",ic:"#1e40af"},
            ].map(k=>(
              <div key={k.label} className="col-6 col-lg-2">
                <div className="kpi-card"><div className="d-flex align-items-center gap-2"><div className="kpi-icon" style={{background:k.bg,width:40,height:40}}><i className={`bi ${k.icon}`} style={{color:k.ic,fontSize:"1rem"}}></i></div><div><div className="kpi-value" style={{fontSize:"1.3rem"}}>{k.value}</div><div className="kpi-label" style={{fontSize:".72rem"}}>{k.label}</div></div></div></div>
              </div>
            ))}
          </div>

          {/* Charts Row 1 */}
          <div className="row g-4 mb-4">
            <div className="col-lg-8">
              <div className="hf-card p-4">
                <h6 className="fw-bold mb-3">Monthly Applications (Last 6 Months)</h6>
                {overview?.monthly_applications?.length>0 ? <Line data={monthlyChart} options={{...chartOpts,plugins:{legend:{display:false}}}}/>  : <p className="text-muted text-center py-4">No data yet.</p>}
              </div>
            </div>
            <div className="col-lg-4">
              <div className="hf-card p-4">
                <h6 className="fw-bold mb-3">Pipeline Distribution</h6>
                {pipeline?.stages?.length>0 ? <Doughnut data={pipelineChart} options={{responsive:true,plugins:{legend:{position:"right",labels:{font:{size:10}}}}}}/>  : <p className="text-muted text-center py-4">No data.</p>}
              </div>
            </div>
          </div>

          {/* Charts Row 2 */}
          <div className="row g-4 mb-4">
            <div className="col-lg-7">
              <div className="hf-card p-4">
                <h6 className="fw-bold mb-3">Source-wise Applications vs Hired</h6>
                {source?.length>0 ? <Bar data={sourceChart} options={{...chartOpts,plugins:{legend:{display:true,position:"top"}}}}/>  : <p className="text-muted text-center py-4">No data.</p>}
              </div>
            </div>
            <div className="col-lg-5">
              <div className="hf-card p-4">
                <h6 className="fw-bold mb-3">Source Conversion Rates</h6>
                <table className="table table-sm mb-0">
                  <thead><tr><th>Source</th><th>Applications</th><th>Hired</th><th>Rate</th></tr></thead>
                  <tbody>
                    {source?.map(s=>(
                      <tr key={s.source}>
                        <td style={{fontSize:".82rem",textTransform:"capitalize"}}>{s.source.replace("_"," ")}</td>
                        <td style={{fontSize:".82rem"}}>{s.total}</td>
                        <td style={{fontSize:".82rem"}}>{s.hired}</td>
                        <td><span className="badge" style={{background:s.conversion>=30?"#d1fae5":s.conversion>=15?"#fef3c7":"#fee2e2",color:s.conversion>=30?"#065f46":s.conversion>=15?"#92400e":"#991b1b",fontSize:".72rem"}}>{s.conversion}%</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Recruiter Performance & Time-to-Hire */}
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="hf-card p-4">
                <h6 className="fw-bold mb-3">Recruiter Performance</h6>
                {recruiter?.length===0&&<p className="text-muted" style={{fontSize:".85rem"}}>No recruiter data yet.</p>}
                <table className="table table-sm mb-0">
                  <thead><tr><th>Recruiter</th><th>Assigned</th><th>Hired</th><th>Hire Rate</th><th>Avg Score</th></tr></thead>
                  <tbody>
                    {recruiter?.map((r,i)=>(
                      <tr key={i}>
                        <td style={{fontSize:".84rem",fontWeight:600}}>{r.recruiter||"—"}</td>
                        <td style={{fontSize:".82rem"}}>{r.assigned}</td>
                        <td style={{fontSize:".82rem"}}>{r.hired}</td>
                        <td><span className="badge" style={{background:r.hire_rate>=30?"#d1fae5":"#fef3c7",color:r.hire_rate>=30?"#065f46":"#92400e",fontSize:".72rem"}}>{r.hire_rate}%</span></td>
                        <td style={{fontSize:".82rem"}}>{r.avg_score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="hf-card p-4">
                <h6 className="fw-bold mb-3">Time-to-Hire by Job</h6>
                <div className="mb-3 p-3 rounded-3" style={{background:"#EEF2FF"}}>
                  <div className="fw-bold" style={{fontSize:"1.4rem",color:"var(--primary)"}}>{tth?.overall_avg_days||0} days</div>
                  <div style={{fontSize:".8rem",color:"#64748b"}}>Overall average time to hire</div>
                </div>
                {tth?.by_job?.length===0&&<p className="text-muted" style={{fontSize:".85rem"}}>No completed hires yet.</p>}
                <table className="table table-sm mb-0">
                  <thead><tr><th>Job</th><th>Hired</th><th>Avg Days</th></tr></thead>
                  <tbody>
                    {tth?.by_job?.map(j=>(
                      <tr key={j.job_id}>
                        <td style={{fontSize:".82rem"}}>{j.job?.title}</td>
                        <td style={{fontSize:".82rem"}}>{j.hired}</td>
                        <td style={{fontSize:".82rem"}}>{Math.round(j.avg_days)} days</td>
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
