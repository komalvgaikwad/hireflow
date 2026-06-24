<?php
namespace App\Http\Controllers\Api;
use App\Models\{Application,Interview,Job,OfferLetter};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
class ReportController extends BaseController {
    public function overview(Request $request) {
        $from = $request->from??now()->subMonths(6)->toDateString();
        $to   = $request->to??now()->toDateString();
        return $this->ok(["total_jobs"=>Job::count(),"total_applications"=>Application::whereBetween("applied_at",[$from,$to." 23:59:59"])->count(),"total_hired"=>Application::where("stage","hired")->whereBetween("last_stage_changed_at",[$from,$to." 23:59:59"])->count(),"total_rejected"=>Application::where("stage","rejected")->whereBetween("last_stage_changed_at",[$from,$to." 23:59:59"])->count(),"offers_sent"=>OfferLetter::where("status","sent")->whereBetween("sent_at",[$from,$to." 23:59:59"])->count(),"offers_accepted"=>OfferLetter::where("status","accepted")->whereBetween("responded_at",[$from,$to." 23:59:59"])->count(),"monthly_applications"=>Application::selectRaw("DATE_FORMAT(applied_at,\'%b %Y\') as month,DATE_FORMAT(applied_at,\'%Y-%m\') as sort_key,COUNT(*) as count")->whereBetween("applied_at",[$from,$to." 23:59:59"])->groupBy("month","sort_key")->orderBy("sort_key")->get()]);
    }
    public function pipeline() {
        $stages=["applied","screening","phone_screen","technical","interview","hr_round","offer","hired","rejected","withdrawn"];
        $counts=Application::selectRaw("stage,COUNT(*) as count")->groupBy("stage")->pluck("count","stage");
        $result=[];
        foreach($stages as $s) $result[]=["stage"=>$s,"label"=>ucwords(str_replace("_"," ",$s)),"count"=>$counts[$s]??0];
        $total=$counts->sum(); $hired=$counts["hired"]??0;
        return $this->ok(["stages"=>$result,"total"=>$total,"hired"=>$hired,"conversion_rate"=>$total>0?round(($hired/$total)*100,1):0]);
    }
    public function source() {
        return $this->ok(Application::selectRaw("source,COUNT(*) as total,SUM(CASE WHEN stage=\'hired\' THEN 1 ELSE 0 END) as hired")->groupBy("source")->get()->map(fn($s)=>["source"=>$s->source,"total"=>$s->total,"hired"=>$s->hired,"conversion"=>$s->total>0?round(($s->hired/$s->total)*100,1):0]));
    }
    public function timeToHire() {
        $jobs=Application::select("job_id",DB::raw("AVG(DATEDIFF(last_stage_changed_at,applied_at)) as avg_days"),DB::raw("COUNT(*) as applications"),DB::raw("SUM(CASE WHEN stage=\'hired\' THEN 1 ELSE 0 END) as hired"))->with("job:id,title")->where("stage","hired")->groupBy("job_id")->get();
        $overall=Application::where("stage","hired")->selectRaw("AVG(DATEDIFF(last_stage_changed_at,applied_at)) as avg")->value("avg");
        return $this->ok(["overall_avg_days"=>round($overall??0,1),"by_job"=>$jobs]);
    }
    public function recruiterPerformance() {
        return $this->ok(Application::select("recruiter_id",DB::raw("COUNT(*) as assigned"),DB::raw("SUM(CASE WHEN stage=\'hired\' THEN 1 ELSE 0 END) as hired"),DB::raw("AVG(screening_score) as avg_score"))->with("recruiter:id,name")->whereNotNull("recruiter_id")->groupBy("recruiter_id")->get()->map(fn($r)=>["recruiter"=>$r->recruiter?->name,"assigned"=>$r->assigned,"hired"=>$r->hired,"hire_rate"=>$r->assigned>0?round(($r->hired/$r->assigned)*100,1):0,"avg_score"=>round($r->avg_score??0,1)]));
    }
}