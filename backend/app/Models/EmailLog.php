<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class EmailLog extends Model {
    public $timestamps=false;
    protected $fillable=["to_email","to_name","type","subject","status","error_message","sent_at"];
    protected $casts=["sent_at"=>"datetime","created_at"=>"datetime"];
}