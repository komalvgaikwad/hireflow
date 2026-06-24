<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\JobController;
use App\Http\Controllers\Api\ApplicationController;
use App\Http\Controllers\Api\InterviewController;
use App\Http\Controllers\Api\OfferLetterController;
use App\Http\Controllers\Api\CandidateController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ReportController;

Route::post("auth/register",[AuthController::class,"register"]);
Route::post("auth/login",   [AuthController::class,"login"]);
Route::get("jobs",          [JobController::class,"index"]);
Route::get("jobs/{slug}",   [JobController::class,"show"]);
Route::get("job-categories",[JobController::class,"categories"]);
Route::get("departments",   [JobController::class,"departments"]);

Route::middleware("auth:sanctum")->group(function(){
    Route::post("auth/logout",  [AuthController::class,"logout"]);
    Route::get("auth/me",       [AuthController::class,"me"]);
    Route::put("auth/profile",  [AuthController::class,"updateProfile"]);
    Route::get("dashboard",     [DashboardController::class,"index"]);
    Route::get("notifications",               [NotificationController::class,"index"]);
    Route::put("notifications/{id}/read",     [NotificationController::class,"markRead"]);
    Route::put("notifications/read-all",      [NotificationController::class,"readAll"]);

    Route::middleware("role:candidate")->group(function(){
        Route::get("candidate/profile",       [CandidateController::class,"profile"]);
        Route::put("candidate/profile",       [CandidateController::class,"updateProfile"]);
        Route::post("candidate/resume",       [CandidateController::class,"uploadResume"]);
        Route::post("jobs/{id}/apply",        [ApplicationController::class,"apply"]);
        Route::get("candidate/applications",  [ApplicationController::class,"myApplications"]);
        Route::get("candidate/applications/{id}",[ApplicationController::class,"myApplicationDetail"]);
        Route::put("candidate/applications/{id}/withdraw",[ApplicationController::class,"withdraw"]);
        Route::get("candidate/interviews",    [InterviewController::class,"myInterviews"]);
        Route::put("interviews/{id}/confirm", [InterviewController::class,"confirmInterview"]);
        Route::get("candidate/offers",        [OfferLetterController::class,"myOffers"]);
        Route::put("offers/{id}/respond",     [OfferLetterController::class,"respond"]);
        Route::get("offers/{id}/download",    [OfferLetterController::class,"download"]);
    });

    Route::middleware("role:hr_manager,recruiter,admin")->group(function(){
        Route::post("jobs",               [JobController::class,"store"]);
        Route::put("jobs/{id}",           [JobController::class,"update"]);
        Route::delete("jobs/{id}",        [JobController::class,"destroy"]);
        Route::post("jobs/{id}/publish",  [JobController::class,"togglePublish"]);
        Route::get("applications",                    [ApplicationController::class,"index"]);
        Route::get("applications/{id}",               [ApplicationController::class,"show"]);
        Route::put("applications/{id}/stage",         [ApplicationController::class,"updateStage"]);
        Route::put("applications/{id}/score",         [ApplicationController::class,"updateScore"]);
        Route::post("applications/{id}/notes",        [ApplicationController::class,"addNote"]);
        Route::get("applications/{id}/notes",         [ApplicationController::class,"notes"]);
        Route::put("applications/{id}/assign",        [ApplicationController::class,"assignRecruiter"]);
        Route::get("interviews",                      [InterviewController::class,"index"]);
        Route::post("interviews",                     [InterviewController::class,"store"]);
        Route::get("interviews/{id}",                 [InterviewController::class,"show"]);
        Route::put("interviews/{id}",                 [InterviewController::class,"update"]);
        Route::delete("interviews/{id}",              [InterviewController::class,"destroy"]);
        Route::post("interviews/{id}/feedback",       [InterviewController::class,"submitFeedback"]);
        Route::post("interviews/{id}/send-reminder",  [InterviewController::class,"sendReminder"]);
        Route::get("offers",              [OfferLetterController::class,"index"]);
        Route::post("offers",             [OfferLetterController::class,"generate"]);
        Route::get("offers/{id}",         [OfferLetterController::class,"show"]);
        Route::put("offers/{id}",         [OfferLetterController::class,"update"]);
        Route::post("offers/{id}/send",   [OfferLetterController::class,"send"]);
        Route::delete("offers/{id}",      [OfferLetterController::class,"destroy"]);
        Route::get("candidates",          [CandidateController::class,"index"]);
        Route::get("candidates/{id}",     [CandidateController::class,"show"]);
        Route::get("reports/overview",             [ReportController::class,"overview"]);
        Route::get("reports/pipeline",             [ReportController::class,"pipeline"]);
        Route::get("reports/source",               [ReportController::class,"source"]);
        Route::get("reports/time-to-hire",         [ReportController::class,"timeToHire"]);
        Route::get("reports/recruiter-performance",[ReportController::class,"recruiterPerformance"]);
    });

    Route::middleware("role:admin")->prefix("admin")->group(function(){
        Route::get("dashboard",       [AdminController::class,"dashboard"]);
        Route::get("users",           [AdminController::class,"users"]);
        Route::put("users/{id}",      [AdminController::class,"updateUser"]);
        Route::delete("users/{id}",   [AdminController::class,"deleteUser"]);
        Route::get("email-logs",      [AdminController::class,"emailLogs"]);
        Route::get("stats",           [AdminController::class,"stats"]);
    });
});
