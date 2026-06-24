<?php
namespace App\Http\Controllers\Api;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller;
class BaseController extends Controller {
    protected function ok($data, string $message="Success", int $status=200): JsonResponse {
        return response()->json(["status"=>true,"message"=>$message,"data"=>$data],$status);
    }
    protected function fail(string $message, int $status=400): JsonResponse {
        return response()->json(["status"=>false,"message"=>$message],$status);
    }
    protected function paginated($p, string $message="Success"): JsonResponse {
        return response()->json(["status"=>true,"message"=>$message,"data"=>$p->items(),"meta"=>["current_page"=>$p->currentPage(),"last_page"=>$p->lastPage(),"per_page"=>$p->perPage(),"total"=>$p->total()]]);
    }
    protected function notify(int $userId, string $type, string $title, string $body, array $extra=[]): void {
        try {
            $url = env("NOTIFICATION_SERVICE_URL","http://localhost:4000");
            $key = env("NOTIFICATION_SERVICE_KEY","hireflow_notif_secret_2026");
            (new \GuzzleHttp\Client(["timeout"=>2]))->post("$url/notify",["json"=>compact("userId","type","title","body")+$extra,"headers"=>["X-Service-Key"=>$key]]);
        } catch(\Exception $e) {}
    }
}