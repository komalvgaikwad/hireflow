import { createContext, useContext, useState } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";
const AuthContext = createContext();
export function AuthProvider({children}){
  const [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem("hf_user"));}catch{return null;}});
  const [loading,setLoading]=useState(false);
  const login=async(email,password)=>{setLoading(true);try{const{data}=await api.post("/auth/login",{email,password});localStorage.setItem("hf_token",data.data.token);localStorage.setItem("hf_user",JSON.stringify(data.data.user));setUser(data.data.user);toast.success(`Welcome back, ${data.data.user.name}!`);return data.data.user;}catch(err){toast.error(err.response?.data?.message||"Login failed");throw err;}finally{setLoading(false);}};
  const register=async(payload)=>{setLoading(true);try{const{data}=await api.post("/auth/register",payload);localStorage.setItem("hf_token",data.data.token);localStorage.setItem("hf_user",JSON.stringify(data.data.user));setUser(data.data.user);toast.success("Account created!");return data.data.user;}catch(err){const e=err.response?.data?.errors;toast.error(e?Object.values(e).flat().join(", "):err.response?.data?.message||"Failed");throw err;}finally{setLoading(false);}};
  const logout=async()=>{try{await api.post("/auth/logout");}catch{}localStorage.removeItem("hf_token");localStorage.removeItem("hf_user");setUser(null);toast.success("Logged out");};
  const isHR=()=>["hr_manager","admin"].includes(user?.role);
  const isStaff=()=>["hr_manager","recruiter","admin"].includes(user?.role);
  return <AuthContext.Provider value={{user,loading,login,register,logout,isAuth:!!user,isHR,isStaff}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);