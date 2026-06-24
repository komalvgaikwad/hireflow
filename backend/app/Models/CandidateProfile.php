<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class CandidateProfile extends Model {
    protected $fillable=["user_id","headline","summary","resume_url","resume_original_name","linkedin_url","github_url","portfolio_url","current_company","current_role","total_experience_years","skills","education","notice_period_days","expected_salary","current_location"];
    protected $casts=["expected_salary"=>"float"];
    public function user() { return $this->belongsTo(User::class); }
}