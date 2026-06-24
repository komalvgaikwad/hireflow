<?php
namespace App\Http\Controllers\Api;
use App\Models\{User,CandidateProfile};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
class CandidateController extends BaseController {
    public function index(Request $request) {
        $q = User::with("candidateProfile")->where("role","candidate");
        if ($s=$request->search) $q->where(fn($q)=>$q->where("name","like","%$s%")->orWhere("email","like","%$s%"));
        if ($sk=$request->skill) $q->whereHas("candidateProfile",fn($q)=>$q->where("skills","like","%$sk%"));
        return $this->paginated($q->latest()->paginate(20));
    }
    public function show(int $id) { return $this->ok(User::with(["candidateProfile","applications.job:id,title,slug"])->where("role","candidate")->findOrFail($id)); }
    public function profile(Request $request) { return $this->ok($request->user()->load("candidateProfile")); }
    public function updateProfile(Request $request) {
        $user = $request->user();
        $data = $request->validate(["headline"=>"nullable|string","summary"=>"nullable|string","linkedin_url"=>"nullable|url","github_url"=>"nullable|url","portfolio_url"=>"nullable|url","current_company"=>"nullable|string","current_role"=>"nullable|string","total_experience_years"=>"integer|min:0","skills"=>"nullable|string","education"=>"nullable|string","notice_period_days"=>"integer|min:0","expected_salary"=>"nullable|numeric","current_location"=>"nullable|string"]);
        CandidateProfile::updateOrCreate(["user_id"=>$user->id],$data);
        return $this->ok($user->fresh("candidateProfile"),"Profile updated");
    }
    public function uploadResume(Request $request) {
        $request->validate(["resume"=>"required|file|mimes:pdf,doc,docx|max:5120"]);
        $file = $request->file("resume");
        $path = $file->store("resumes","public");
        $user = $request->user();
        CandidateProfile::updateOrCreate(["user_id"=>$user->id],["resume_url"=>Storage::url("public/$path"),"resume_original_name"=>$file->getClientOriginalName()]);
        return $this->ok(["resume_url"=>Storage::url("public/$path")],"Resume uploaded");
    }
}