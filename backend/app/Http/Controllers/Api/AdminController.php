<?php
namespace App\Http\Controllers\Api;
use App\Models\{User,Job,Application,EmailLog};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
class AdminController extends BaseController {
    public function dashboard() {
        return $this->ok(["total_users"=>User::count(),"total_jobs"=>Job::count(),"total_applications"=>Application::count(),"candidates"=>User::where("role","candidate")->count(),"recruiters"=>User::whereIn("role",["recruiter","hr_manager"])->count(),"hired_total"=>Application::where("stage","hired")->count(),"recent_users"=>User::latest()->take(6)->get(),"recent_jobs"=>Job::with("postedBy:id,name")->latest()->take(5)->get()]);
    }
    public function users(Request $request) {
        $q = User::query();
        if ($r=$request->role)   $q->where("role",$r);
        if ($s=$request->search) $q->where(fn($q)=>$q->where("name","like","%$s%")->orWhere("email","like","%$s%"));
        return $this->paginated($q->latest()->paginate(20));
    }
    public function updateUser(Request $request, int $id) {
        $user = User::findOrFail($id);
        $user->update($request->validate(["role"=>"in:admin,hr_manager,recruiter,candidate","is_active"=>"boolean","name"=>"sometimes|string"]));
        return $this->ok($user,"Updated");
    }
    public function deleteUser(int $id) { User::findOrFail($id)->delete(); return $this->ok(null,"Deleted"); }
    public function emailLogs(Request $request) { return $this->paginated(EmailLog::latest("created_at")->paginate(30)); }
    public function stats() { return $this->ok(["monthly"=>Application::selectRaw("DATE_FORMAT(applied_at,\'%b %Y\') as month,COUNT(*) as count")->groupBy("month")->orderByRaw("MIN(applied_at)")->take(6)->get()]); }
}