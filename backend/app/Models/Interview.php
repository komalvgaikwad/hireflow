<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Interview extends Model {
    protected $fillable=["application_id","job_id","candidate_id","interviewer_id","scheduled_by","round_number","round_name","type","scheduled_at","duration_minutes","location_or_link","status","feedback","rating","outcome","candidate_confirmed","reminder_sent","notes"];
    protected $casts=["scheduled_at"=>"datetime","candidate_confirmed"=>"boolean","reminder_sent"=>"boolean"];
    public function application() { return $this->belongsTo(Application::class); }
    public function job()         { return $this->belongsTo(Job::class); }
    public function candidate()   { return $this->belongsTo(User::class,"candidate_id"); }
    public function interviewer() { return $this->belongsTo(User::class,"interviewer_id"); }
    public function scheduledBy() { return $this->belongsTo(User::class,"scheduled_by"); }
}