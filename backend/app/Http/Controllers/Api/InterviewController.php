<?php
namespace App\Http\Controllers\Api;
use App\Models\{Interview,Application,Notification};
use Illuminate\Http\Request;
class InterviewController extends BaseController {
    public function index(Request $request) {
        $q = Interview::with(["candidate:id,name,email,phone","job:id,title","interviewer:id,name","application:id,stage"]);
        if ($s=$request->status)   $q->where("status",$s);
        if ($jid=$request->job_id) $q->where("job_id",$jid);
        if ($dt=$request->date)    $q->whereDate("scheduled_at",$dt);
        return $this->ok($q->orderBy("scheduled_at")->get());
    }
    public function myInterviews(Request $request) {
        return $this->ok(Interview::with(["job:id,title,location","interviewer:id,name","scheduledBy:id,name"])->where("candidate_id",$request->user()->id)->orderBy("scheduled_at")->get());
    }
    public function show(int $id) { return $this->ok(Interview::with(["candidate:id,name,email","job","interviewer:id,name","application"])->findOrFail($id)); }
    public function store(Request $request) {
        $data = $request->validate(["application_id"=>"required|integer","round_number"=>"integer|min:1","round_name"=>"required|string","type"=>"in:phone,video,in_person,technical,hr","scheduled_at"=>"required|date|after:now","duration_minutes"=>"integer|min:15","location_or_link"=>"nullable|string","interviewer_id"=>"nullable|integer","notes"=>"nullable|string"]);
        $app  = Application::with(["candidate","job"])->findOrFail($data["application_id"]);
        $data["job_id"]       = $app->job_id;
        $data["candidate_id"] = $app->candidate_id;
        $data["scheduled_by"] = $request->user()->id;
        $interview = Interview::create($data);
        $dt = \Carbon\Carbon::parse($data["scheduled_at"])->format("l, d M Y \\a\\t h:i A");
        Notification::create(["user_id"=>$app->candidate_id,"type"=>"interview_scheduled","title"=>"Interview Scheduled","body"=>"{$data["round_name"]} scheduled for {$app->job->title} on {$dt}.","data"=>["interview_id"=>$interview->id]]);
        $this->notify($app->candidate_id,"interview_scheduled","Interview Scheduled","Your {$data["round_name"]} is scheduled.",["email"=>$app->candidate->email,"name"=>$app->candidate->name,"job_title"=>$app->job->title,"round_name"=>$data["round_name"],"scheduled_at"=>$dt,"location_or_link"=>$data["location_or_link"]??""]);
        return $this->ok($interview->load(["candidate:id,name","job:id,title","interviewer:id,name"]),"Interview scheduled",201);
    }
    public function update(Request $request, int $id) {
        $interview = Interview::findOrFail($id);
        $interview->update($request->validate(["round_name"=>"sometimes|string","type"=>"in:phone,video,in_person,technical,hr","scheduled_at"=>"sometimes|date","duration_minutes"=>"integer","location_or_link"=>"nullable|string","interviewer_id"=>"nullable|integer","status"=>"in:scheduled,confirmed,completed,cancelled,no_show","notes"=>"nullable|string"]));
        return $this->ok($interview->fresh(),"Interview updated");
    }
    public function destroy(int $id) { Interview::findOrFail($id)->delete(); return $this->ok(null,"Cancelled"); }
    public function confirmInterview(Request $request, int $id) {
        Interview::where("candidate_id",$request->user()->id)->findOrFail($id)->update(["candidate_confirmed"=>true,"status"=>"confirmed"]);
        return $this->ok(null,"Confirmed");
    }
    public function submitFeedback(Request $request, int $id) {
        $data = $request->validate(["feedback"=>"required|string","rating"=>"required|integer|min:1|max:5","outcome"=>"required|in:proceed,reject,hold,hired","status"=>"in:completed,no_show"]);
        $interview = Interview::with(["application","candidate","job"])->findOrFail($id);
        $interview->update(array_merge($data,["status"=>$data["status"]??"completed"]));
        if ($data["outcome"]==="hired")  $interview->application->update(["stage"=>"hired","last_stage_changed_at"=>now()]);
        if ($data["outcome"]==="reject") $interview->application->update(["stage"=>"rejected","last_stage_changed_at"=>now()]);
        Notification::create(["user_id"=>$interview->candidate_id,"type"=>"interview_completed","title"=>"Interview Evaluated","body"=>"Your {$interview->round_name} for {$interview->job->title} has been evaluated.","data"=>["interview_id"=>$id]]);
        return $this->ok(null,"Feedback submitted");
    }
    public function sendReminder(Request $request, int $id) {
        $interview = Interview::with(["candidate","job"])->findOrFail($id);
        $dt = \Carbon\Carbon::parse($interview->scheduled_at)->format("l, d M Y \\a\\t h:i A");
        $this->notify($interview->candidate_id,"interview_reminder","Interview Reminder","Your interview is coming up!",["email"=>$interview->candidate->email,"name"=>$interview->candidate->name,"job_title"=>$interview->job->title,"round_name"=>$interview->round_name,"scheduled_at"=>$dt,"location_or_link"=>$interview->location_or_link??""]);
        $interview->update(["reminder_sent"=>true]);
        return $this->ok(null,"Reminder sent");
    }
}