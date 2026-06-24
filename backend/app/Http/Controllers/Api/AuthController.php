<?php
namespace App\Http\Controllers\Api;
use App\Models\{User,CandidateProfile,Notification};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Auth,Hash};
class AuthController extends BaseController {
    public function register(Request $request) {
        $data = $request->validate(["name"=>"required|string|max:255","email"=>"required|email|unique:users","password"=>"required|min:6|confirmed","role"=>"in:candidate,recruiter","phone"=>"nullable|string"]);
        $user = User::create(["name"=>$data["name"],"email"=>$data["email"],"password"=>Hash::make($data["password"]),"role"=>$data["role"]??"candidate","phone"=>$data["phone"]??null,"email_verified_at"=>now()]);
        if ($user->role==="candidate") CandidateProfile::create(["user_id"=>$user->id]);
        $token = $user->createToken("auth_token")->plainTextToken;
        Notification::create(["user_id"=>$user->id,"type"=>"welcome","title"=>"Welcome to HireFlow!","body"=>"Your account is ready."]);
        $this->notify($user->id,"welcome","Welcome to HireFlow!","Hi {$user->name}, your account is ready.",["email"=>$user->email,"name"=>$user->name,"role"=>$user->role]);
        return $this->ok(["user"=>$user,"token"=>$token],"Registered",201);
    }
    public function login(Request $request) {
        $data = $request->validate(["email"=>"required|email","password"=>"required"]);
        if (!Auth::attempt(["email"=>$data["email"],"password"=>$data["password"]])) return $this->fail("Invalid credentials",401);
        $user = Auth::user();
        if (!$user->is_active) return $this->fail("Account inactive",403);
        $user->tokens()->delete();
        $token = $user->createToken("auth_token")->plainTextToken;
        return $this->ok(["user"=>$user,"token"=>$token],"Login successful");
    }
    public function logout(Request $request) { $request->user()->currentAccessToken()->delete(); return $this->ok(null,"Logged out"); }
    public function me(Request $request) {
        $user = $request->user();
        $user->unread_notifications = $user->notifications()->where("is_read",false)->count();
        if ($user->role==="candidate") $user->load("candidateProfile");
        return $this->ok($user);
    }
    public function updateProfile(Request $request) {
        $user = $request->user();
        $data = $request->validate(["name"=>"sometimes|string","phone"=>"nullable|string","password"=>"nullable|min:6|confirmed"]);
        if (!empty($data["password"])) $data["password"] = Hash::make($data["password"]); else unset($data["password"]);
        $user->update($data);
        return $this->ok($user,"Profile updated");
    }
}