<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class OfferLetter extends Model {
    protected $fillable=["application_id","candidate_id","job_id","generated_by","offer_number","designation","department","joining_date","salary_ctc","salary_breakup","probation_months","work_location","employment_type","additional_terms","status","pdf_url","sent_at","responded_at","expires_at","candidate_response"];
    protected $casts=["salary_breakup"=>"array","joining_date"=>"date","expires_at"=>"date","sent_at"=>"datetime","responded_at"=>"datetime","salary_ctc"=>"float"];
    public function candidate()   { return $this->belongsTo(User::class,"candidate_id"); }
    public function job()         { return $this->belongsTo(Job::class); }
    public function application() { return $this->belongsTo(Application::class); }
    public function generatedBy() { return $this->belongsTo(User::class,"generated_by"); }
}