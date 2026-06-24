<?php
namespace App\Http\Controllers\Api;
use App\Models\{Job,Department,JobCategory};
use Illuminate\Http\Request;
use Illuminate\Support\Str;
class JobController extends BaseController {
    public function index(Request $request) {
        $q = Job::with(["postedBy:id,name","department:id,name","category:id,name,icon"])->where("is_published",true)->where("is_active",true);
        if ($s=$request->search)       $q->where(fn($q)=>$q->where("title","like","%$s%")->orWhere("location","like","%$s%")->orWhere("skills_required","like","%$s%"));
        if ($t=$request->type)         $q->where("type",$t);
        if ($d=$request->department_id)$q->where("department_id",$d);
        if ($c=$request->category_id)  $q->where("category_id",$c);
        if ($request->fresher==="true") $q->where("experience_min",0);
        return $this->paginated($q->latest()->paginate(12));
    }
    public function show(string $slug) {
        $job = Job::with(["postedBy:id,name","department","category"])->where("slug",$slug)->where("is_active",true)->firstOrFail();
        return $this->ok($job);
    }
    public function categories() { return $this->ok(\App\Models\JobCategory::withCount("jobs")->get()); }
    public function departments() { return $this->ok(Department::withCount("jobs")->get()); }
    public function store(Request $request) {
        $data = $request->validate(["title"=>"required|string","description"=>"nullable|string","requirements"=>"nullable|array","responsibilities"=>"nullable|array","skills_required"=>"nullable|string","type"=>"in:full_time,part_time,contract,internship,remote","experience_min"=>"integer|min:0","experience_max"=>"integer|min:0","salary_min"=>"nullable|numeric","salary_max"=>"nullable|numeric","location"=>"nullable|string","vacancies"=>"integer|min:1","department_id"=>"nullable|integer","category_id"=>"nullable|integer","application_deadline"=>"nullable|date"]);
        $data["posted_by"] = $request->user()->id;
        $data["slug"]      = Str::slug($data["title"])."-".Str::random(5);
        return $this->ok(Job::create($data)->load("postedBy:id,name","department","category"),"Job created",201);
    }
    public function update(Request $request, int $id) {
        $job = Job::findOrFail($id);
        $job->update($request->validate(["title"=>"sometimes|string","description"=>"nullable|string","requirements"=>"nullable|array","responsibilities"=>"nullable|array","skills_required"=>"nullable|string","type"=>"in:full_time,part_time,contract,internship,remote","experience_min"=>"integer|min:0","experience_max"=>"integer|min:0","salary_min"=>"nullable|numeric","salary_max"=>"nullable|numeric","location"=>"nullable|string","vacancies"=>"integer|min:1","department_id"=>"nullable|integer","category_id"=>"nullable|integer","application_deadline"=>"nullable|date"]));
        return $this->ok($job->fresh(["postedBy:id,name","department","category"]),"Job updated");
    }
    public function destroy(int $id) { Job::findOrFail($id)->delete(); return $this->ok(null,"Deleted"); }
    public function togglePublish(int $id) { $job=Job::findOrFail($id); $job->update(["is_published"=>!$job->is_published]); return $this->ok($job,$job->is_published?"Published":"Unpublished"); }
}