<?php
namespace App\Http\Controllers\Api;
use App\Models\{Job,Application,Interview,OfferLetter,User};
use Illuminate\Http\Request;
class DashboardController extends BaseController {
    public function index(Request $request) {
        $user = $request->user();
        return match($user->role) {
            "candidate"  => $this->candidateDashboard($user),
            "recruiter"  => $this->recruiterDashboard($user),
            "hr_manager" => $this->hrDashboard(),
            "admin"      => $this->hrDashboard(),
            default      => $this->ok([])
        };
    }
    private function candidateDashboard($user) {
        $apps     = Application::with(["job.department","job.category","interviews"=>fn($q)=>$q->orderByDesc("scheduled_at")->take(1),"offerLetter"])->where("candidate_id",$user->id)->latest("applied_at")->get();
        $upcoming = Interview::with(["job:id,title","interviewer:id,name"])->where("candidate_id",$user->id)->where("scheduled_at",">=",now())->where("status","!=","cancelled")->orderBy("scheduled_at")->take(5)->get();
        $offers   = OfferLetter::with("job:id,title")->where("candidate_id",$user->id)->where("status","sent")->get();
        return $this->ok(["total_applications"=>$apps->count(),"in_pipeline"=>$apps->whereNotIn("stage",["hired","rejected","withdrawn"])->count(),"upcoming_interviews"=>$upcoming->count(),"pending_offers"=>$offers->count(),"applications"=>$apps,"upcoming_interviews_list"=>$upcoming,"offers"=>$offers,"notifications"=>$user->notifications()->where("is_read",false)->latest("created_at")->take(5)->get()]);
    }
    private function recruiterDashboard($user) {
        $myApps  = Application::where("recruiter_id",$user->id);
        $pipeline= Application::where("recruiter_id",$user->id)->selectRaw("stage, COUNT(*) as count")->groupBy("stage")->pluck("count","stage");
        $recent  = Application::with(["candidate:id,name,email","job:id,title","recruiter:id,name"])->where("recruiter_id",$user->id)->latest("last_stage_changed_at")->take(10)->get();
        return $this->ok(["total_assigned"=>$myApps->count(),"active"=>$myApps->whereNotIn("stage",["hired","rejected","withdrawn"])->count(),"hired"=>$myApps->where("stage","hired")->count(),"interviews_today"=>Interview::where("scheduled_by",$user->id)->whereDate("scheduled_at",today())->count(),"pipeline"=>$pipeline,"recent_applications"=>$recent]);
    }
    private function hrDashboard() {
        return $this->ok(["total_jobs"=>Job::where("is_active",true)->count(),"published_jobs"=>Job::where("is_published",true)->count(),"total_applications"=>Application::count(),"hired_this_month"=>Application::where("stage","hired")->whereMonth("last_stage_changed_at",now()->month)->count(),"pending_offers"=>OfferLetter::where("status","sent")->count(),"interviews_today"=>Interview::whereDate("scheduled_at",today())->count(),"pipeline_stats"=>Application::selectRaw("stage, COUNT(*) as count")->groupBy("stage")->pluck("count","stage"),"source_stats"=>Application::selectRaw("source, COUNT(*) as count")->groupBy("source")->pluck("count","source"),"recent_applications"=>Application::with(["candidate:id,name,email","job:id,title","recruiter:id,name"])->latest("applied_at")->take(8)->get(),"upcoming_interviews"=>Interview::with(["candidate:id,name","job:id,title","interviewer:id,name"])->where("scheduled_at",">=",now())->where("status","!=","cancelled")->orderBy("scheduled_at")->take(6)->get()]);
    }
}