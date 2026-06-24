<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Department extends Model {
    public $timestamps=false;
    protected $fillable=["name","description"];
    public function jobs() { return $this->hasMany(Job::class); }
}