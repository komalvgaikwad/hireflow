<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class ApplicationNote extends Model {
    public $timestamps=false;
    protected $fillable=["application_id","user_id","note","is_private"];
    protected $casts=["is_private"=>"boolean","created_at"=>"datetime"];
    public function user() { return $this->belongsTo(User::class); }
}