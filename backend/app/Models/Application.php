<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Application extends Model {
    protected $fillable = ["job_id","candidate_id","recruiter_id","stage","status","cover_letter","resume_url","resume_original_name","source","referral_name","screening_score","recruiter_notes","rejection_reason","applied_at","last_stage_changed_at"];
    protected $casts    = ["applied_at"=>"datetime","last_stage_changed_at"=>"datetime"];
    public function job()         { return $this->belongsTo(Job::class); }
    public function candidate()   { return $this->belongsTo(User::class,"candidate_id"); }
    public function recruiter()   { return $this->belongsTo(User::class,"recruiter_id"); }
    public function interviews()  { return $this->hasMany(Interview::class); }
    public function offerLetter() { return $this->hasOne(OfferLetter::class); }
    public function notes()       { return $this->hasMany(ApplicationNote::class)->latest(); }
}