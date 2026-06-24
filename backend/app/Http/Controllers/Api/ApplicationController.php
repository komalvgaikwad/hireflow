<?php
namespace App\Http\Controllers\Api;
use App\Models\{Application,ApplicationNote,Job,Notification};
use Illuminate\Http\Request;
class ApplicationController extends BaseController {
    public function index(Request $request) {
        $q = Application::with(["job:id,title,slug,type,location","candidate:id,name,email,phone","candidate.candidateProfile","recruiter:id,name"]);
        if ($jid=$request->job_id)       $q->where("job_id",$jid);
        if ($st=$request->stage)         $q->where("stage",$st);
        if ($rid=$request->recruiter_id) $q->where("recruiter_id",$rid);
        if ($s=$request->search)         $q->whereHas("candidate",fn($q)=>$q->where("name","like","%$s%")->orWhere("email","like","%$s%"));
        return $this->paginated($q->latest("last_stage_changed_at")->paginate(20));
    }
    public function show(int $id) {
        return $this->ok(Application::with(["job","candidate.candidateProfile","recruiter:id,name","interviews.interviewer:id,name","offerLetter","notes.user:id,name,role"])->findOrFail($id));
    }
    public function apply(Request $request, int $jobId) {
        $candidate = $request->user();
        $job = Job::findOrFail($jobId);
        if (!$job->is_published||!$job->is_active) return $this->fail("Job not accepting applications");
        if (Application::where("job_id",$jobId)->where("candidate_id",$candidate->id)->exists()) return $this->fail("Already applied");
        $data = $request->validate(["cover_letter"=>"nullable|string","source"=>"in:direct,linkedin,naukri,indeed,referral,walk_in,other","referral_name"=>"nullable|string"]);
        $app = Application::create(["job_id"=>$jobId,"candidate_id"=>$candidate->id,"cover_letter"=>$data["cover_letter"]??null,"source"=>$data["source"]??"direct","applied_at"=>now(),"last_stage_changed_at"=>now()]);
        Job::where("id",$jobId)->increment("total_applications");
        Notification::create(["user_id"=>$candidate->id,"type"=>"application_received","title"=>"Application Submitted","body"=>"Your application for {$job->title} has been received.","data"=>["job_id"=>$jobId]]);
        Notification::create(["user_id"=>$job->posted_by,"type"=>"new_application","title"=>"New Application","body"=>"{$candidate->name} applied for {$job->title}","data"=>["job_id"=>$jobId,"candidate_id"=>$candidate->id]]);
        $this->notify($candidate->id,"application_received","Application Received","Your application is under review.",["email"=>$candidate->email,"name"=>$candidate->name,"job_title"=>$job->title,"company"=>env("COMPANY_NAME","HireFlow")]);
        return $this->ok($app->load("job:id,title,slug"),"Application submitted",201);
    }
    public function myApplications(Request $request) {
        return $this->ok(Application::with(["job.department","job.category","interviews"=>fn($q)=>$q->orderByDesc("scheduled_at")->take(1),"offerLetter"])->where("candidate_id",$request->user()->id)->latest("applied_at")->get());
    }
    public function myApplicationDetail(Request $request, int $id) {
        return $this->ok(Application::with(["job","interviews.interviewer:id,name","offerLetter"])->where("candidate_id",$request->user()->id)->findOrFail($id));
    }
    public function withdraw(Request $request, int $id) {
        $app = Application::where("candidate_id",$request->user()->id)->findOrFail($id);
        if (in_array($app->stage,["hired","offer"])) return $this->fail("Cannot withdraw at this stage");
        $app->update(["stage"=>"withdrawn","last_stage_changed_at"=>now()]);
        return $this->ok(null,"Withdrawn");
    }
    public function updateStage(Request $request, int $id) {
        $data = $request->validate(["stage"=>"required|in:applied,screening,phone_screen,technical,interview,hr_round,offer,hired,rejected,withdrawn","rejection_reason"=>"nullable|string"]);
        $app  = Application::with(["candidate","job"])->findOrFail($id);
        $app->update(["stage"=>$data["stage"],"rejection_reason"=>$data["rejection_reason"]??$app->rejection_reason,"last_stage_changed_at"=>now()]);
        $label = ucwords(str_replace("_"," ",$data["stage"]));
        Notification::create(["user_id"=>$app->candidate_id,"type"=>"stage_changed","title"=>"Application Update","body"=>"Your application for {$app->job->title} moved to {$label}.","data"=>["application_id"=>$id,"stage"=>$data["stage"]]]);
        $this->notify($app->candidate_id,"stage_changed","Application Update","Your application moved to {$label}.",["email"=>$app->candidate->email,"name"=>$app->candidate->name,"job_title"=>$app->job->title,"stage"=>$label]);
        return $this->ok($app->fresh(),"Stage updated");
    }
    public function updateScore(Request $request, int $id) {
        Application::findOrFail($id)->update($request->validate(["screening_score"=>"required|integer|min:0|max:100","recruiter_notes"=>"nullable|string"]));
        return $this->ok(null,"Score updated");
    }
    public function addNote(Request $request, int $id) {
        $data = $request->validate(["note"=>"required|string","is_private"=>"boolean"]);
        return $this->ok(ApplicationNote::create(["application_id"=>$id,"user_id"=>$request->user()->id,"note"=>$data["note"],"is_private"=>$data["is_private"]??true])->load("user:id,name,role"),"Note added",201);
    }
    public function notes(int $id) { return $this->ok(ApplicationNote::with("user:id,name,role")->where("application_id",$id)->latest("created_at")->get()); }
    public function assignRecruiter(Request $request, int $id) {
        $data = $request->validate(["recruiter_id"=>"required|integer|exists:users,id"]);
        Application::findOrFail($id)->update(["recruiter_id"=>$data["recruiter_id"]]);
        return $this->ok(null,"Recruiter assigned");
    }
}