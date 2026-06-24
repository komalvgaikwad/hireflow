import axios from "axios";
const api = axios.create({baseURL:"/api",headers:{"Content-Type":"application/json",Accept:"application/json"}});
api.interceptors.request.use(cfg=>{const t=localStorage.getItem("hf_token");if(t)cfg.headers.Authorization=`Bearer ${t}`;return cfg;});
api.interceptors.response.use(r=>r,err=>{if(err.response?.status===401){localStorage.removeItem("hf_token");localStorage.removeItem("hf_user");window.location.href="/login";}return Promise.reject(err);});
export default api;