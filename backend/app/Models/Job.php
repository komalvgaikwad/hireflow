<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Job extends Model {
    protected $fillable = ["posted_by","department_id","category_id","title","slug","description","requirements","responsibilities","skills_required","type","experience_min","experience_max","salary_min","salary_max","location","vacancies","is_published","is_active","application_deadline","total_applications"];
    protected $casts    = ["is_published"=>"boolean","is_active"=>"boolean","requirements"=>"array","responsibilities"=>"array","salary_min"=>"float","salary_max"=>"float","application_deadline"=>"date"];
    public function postedBy()     { return $this->belongsTo(User::class,"posted_by"); }
    public function department()   { return $this->belongsTo(Department::class); }
    public function category()     { return $this->belongsTo(JobCategory::class); }
    public function applications() { return $this->hasMany(Application::class); }
    public function interviews()   { return $this->hasMany(Interview::class); }
}