import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Home from "./pages/Home";
import Jobs from "./pages/Jobs";
import JobDetail from "./pages/JobDetail";
import CandidateDash from "./pages/candidate/Dashboard";
import MyApplications from "./pages/candidate/MyApplications";
import MyInterviews from "./pages/candidate/MyInterviews";
import MyOffers from "./pages/candidate/MyOffers";
import CandidateProfile from "./pages/candidate/Profile";
import HRDash from "./pages/hr/Dashboard";
import JobsManage from "./pages/hr/JobsManage";
import Pipeline from "./pages/hr/Pipeline";
import ApplicationDetail from "./pages/hr/ApplicationDetail";
import InterviewsHR from "./pages/hr/Interviews";
import OffersHR from "./pages/hr/Offers";
import CandidatesList from "./pages/hr/CandidatesList";
import Reports from "./pages/hr/Reports";
import AdminDash from "./pages/admin/Dashboard";
import AdminUsers from "./pages/admin/Users";
function Guard({children,roles}){const{user,isAuth}=useAuth();if(!isAuth)return <Navigate to="/login" replace/>;if(roles&&!roles.includes(user?.role))return <Navigate to="/" replace/>;return children;}
export default function App(){
  return <AuthProvider><Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/jobs" element={<Jobs/>}/>
    <Route path="/jobs/:slug" element={<JobDetail/>}/>
    <Route path="/login" element={<Login/>}/>
    <Route path="/register" element={<Register/>}/>
    <Route path="/dashboard" element={<Guard roles={["candidate"]}><CandidateDash/></Guard>}/>
    <Route path="/my-applications" element={<Guard roles={["candidate"]}><MyApplications/></Guard>}/>
    <Route path="/my-interviews" element={<Guard roles={["candidate"]}><MyInterviews/></Guard>}/>
    <Route path="/my-offers" element={<Guard roles={["candidate"]}><MyOffers/></Guard>}/>
    <Route path="/profile" element={<Guard roles={["candidate"]}><CandidateProfile/></Guard>}/>
    <Route path="/hr" element={<Guard roles={["hr_manager","recruiter","admin"]}><HRDash/></Guard>}/>
    <Route path="/hr/jobs" element={<Guard roles={["hr_manager","recruiter","admin"]}><JobsManage/></Guard>}/>
    <Route path="/hr/pipeline" element={<Guard roles={["hr_manager","recruiter","admin"]}><Pipeline/></Guard>}/>
    <Route path="/hr/applications/:id" element={<Guard roles={["hr_manager","recruiter","admin"]}><ApplicationDetail/></Guard>}/>
    <Route path="/hr/interviews" element={<Guard roles={["hr_manager","recruiter","admin"]}><InterviewsHR/></Guard>}/>
    <Route path="/hr/offers" element={<Guard roles={["hr_manager","recruiter","admin"]}><OffersHR/></Guard>}/>
    <Route path="/hr/candidates" element={<Guard roles={["hr_manager","recruiter","admin"]}><CandidatesList/></Guard>}/>
    <Route path="/hr/reports" element={<Guard roles={["hr_manager","recruiter","admin"]}><Reports/></Guard>}/>
    <Route path="/admin" element={<Guard roles={["admin"]}><AdminDash/></Guard>}/>
    <Route path="/admin/users" element={<Guard roles={["admin"]}><AdminUsers/></Guard>}/>
    <Route path="*" element={<Navigate to="/"/>}/>
  </Routes></AuthProvider>;
}