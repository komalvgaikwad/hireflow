<?php
namespace App\Models;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;
class User extends Authenticatable {
    use HasApiTokens;
    protected $fillable = ["name","email","password","role","phone","avatar","is_active"];
    protected $hidden   = ["password","remember_token"];
    protected $casts    = ["email_verified_at"=>"datetime","is_active"=>"boolean"];
    public function candidateProfile() { return $this->hasOne(CandidateProfile::class); }
    public function applications()     { return $this->hasMany(Application::class,"candidate_id"); }
    public function interviews()       { return $this->hasMany(Interview::class,"candidate_id"); }
    public function postedJobs()       { return $this->hasMany(Job::class,"posted_by"); }
    public function notifications()    { return $this->hasMany(Notification::class); }
}