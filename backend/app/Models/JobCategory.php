<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class JobCategory extends Model {
    public $timestamps=false;
    protected $fillable=["name","icon"];
    public function jobs() { return $this->hasMany(Job::class,"category_id"); }
}