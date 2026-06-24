<?php
namespace App\Http\Controllers\Api;
use App\Models\Notification;
use Illuminate\Http\Request;
class NotificationController extends BaseController {
    public function index(Request $request) {
        $n = Notification::where("user_id",$request->user()->id)->latest("created_at")->take(30)->get();
        return $this->ok(["notifications"=>$n,"unread"=>$n->where("is_read",false)->count()]);
    }
    public function markRead(Request $request, int $id) { Notification::where("id",$id)->where("user_id",$request->user()->id)->update(["is_read"=>true]); return $this->ok(null,"Read"); }
    public function readAll(Request $request) { Notification::where("user_id",$request->user()->id)->update(["is_read"=>true]); return $this->ok(null,"All read"); }
}