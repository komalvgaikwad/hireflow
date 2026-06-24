<?php
namespace App\Http\Controllers\Api;
use App\Models\{OfferLetter,Application,Notification};
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;
class OfferLetterController extends BaseController {
    public function index(Request $request) {
        $q = OfferLetter::with(["candidate:id,name,email","job:id,title","application:id,stage"]);
        if ($s=$request->status) $q->where("status",$s);
        return $this->paginated($q->latest()->paginate(20));
    }
    public function show(int $id) { return $this->ok(OfferLetter::with(["candidate:id,name,email,phone","job","application","generatedBy:id,name"])->findOrFail($id)); }
    public function myOffers(Request $request) { return $this->ok(OfferLetter::with(["job:id,title,location","generatedBy:id,name"])->where("candidate_id",$request->user()->id)->latest()->get()); }
    public function generate(Request $request) {
        $data = $request->validate(["application_id"=>"required|integer|exists:applications,id","designation"=>"required|string","department"=>"nullable|string","joining_date"=>"nullable|date","salary_ctc"=>"required|numeric|min:1","salary_breakup"=>"nullable|array","probation_months"=>"integer|min:0","work_location"=>"nullable|string","employment_type"=>"nullable|string","additional_terms"=>"nullable|string","expires_at"=>"nullable|date"]);
        $app = Application::with(["candidate","job"])->findOrFail($data["application_id"]);
        $year = date("Y");
        $seq  = OfferLetter::whereYear("created_at",$year)->count()+1;
        $offerNum = "HF-OFFER-{$year}-".str_pad($seq,3,"0",STR_PAD_LEFT);
        $offer = OfferLetter::create(array_merge($data,["candidate_id"=>$app->candidate_id,"job_id"=>$app->job_id,"generated_by"=>$request->user()->id,"offer_number"=>$offerNum,"status"=>"draft"]));
        try {
            $pdf = Pdf::loadView("offer_letter",["offer"=>$offer->load(["candidate","job","generatedBy"])]);
            $filename = "offers/offer_{$offerNum}.pdf";
            Storage::disk("public")->put($filename,$pdf->output());
            $offer->update(["pdf_url"=>Storage::url("public/{$filename}")]);
        } catch(\Exception $e) {}
        $app->update(["stage"=>"offer","last_stage_changed_at"=>now()]);
        return $this->ok($offer->fresh(["candidate","job"]),"Offer letter generated",201);
    }
    public function update(Request $request, int $id) {
        $offer = OfferLetter::findOrFail($id);
        if ($offer->status!=="draft") return $this->fail("Only draft offers can be edited");
        $offer->update($request->validate(["designation"=>"sometimes|string","salary_ctc"=>"sometimes|numeric","joining_date"=>"nullable|date","additional_terms"=>"nullable|string","expires_at"=>"nullable|date"]));
        return $this->ok($offer->fresh(),"Updated");
    }
    public function send(Request $request, int $id) {
        $offer = OfferLetter::with(["candidate","job"])->findOrFail($id);
        if (!in_array($offer->status,["draft","sent"])) return $this->fail("Cannot send");
        $offer->update(["status"=>"sent","sent_at"=>now()]);
        Notification::create(["user_id"=>$offer->candidate_id,"type"=>"offer_received","title"=>"Offer Letter Received!","body"=>"You received an offer for {$offer->job->title}.","data"=>["offer_id"=>$id]]);
        $this->notify($offer->candidate_id,"offer_letter","Offer Letter — {$offer->job->title}","You have received an offer!",["email"=>$offer->candidate->email,"name"=>$offer->candidate->name,"job_title"=>$offer->job->title,"offer_number"=>$offer->offer_number,"salary_ctc"=>$offer->salary_ctc,"joining_date"=>$offer->joining_date?$offer->joining_date->format("d M Y"):"TBD","expires_at"=>$offer->expires_at?$offer->expires_at->format("d M Y"):"Open"]);
        return $this->ok(null,"Offer sent");
    }
    public function respond(Request $request, int $id) {
        $offer = OfferLetter::with(["candidate","job","application"])->where("candidate_id",$request->user()->id)->findOrFail($id);
        $data  = $request->validate(["response"=>"required|in:accepted,rejected","candidate_response"=>"nullable|string"]);
        $status = $data["response"]==="accepted"?"accepted":"rejected";
        $offer->update(["status"=>$status,"responded_at"=>now(),"candidate_response"=>$data["candidate_response"]??null]);
        $offer->application->update(["stage"=>$data["response"]==="accepted"?"hired":"rejected","last_stage_changed_at"=>now()]);
        Notification::create(["user_id"=>$offer->generated_by,"type"=>"offer_responded","title"=>"Offer ".ucfirst($status),"body"=>"{$offer->candidate->name} {$status} the offer for {$offer->job->title}.","data"=>["offer_id"=>$id]]);
        return $this->ok(null,"Response recorded");
    }
    public function download(Request $request, int $id) {
        $offer = OfferLetter::findOrFail($id);
        $pdf = Pdf::loadView("offer_letter",["offer"=>$offer->load(["candidate","job","generatedBy"])]);
        return $pdf->download("Offer_{$offer->offer_number}.pdf");
    }
    public function destroy(int $id) {
        $offer = OfferLetter::findOrFail($id);
        if ($offer->status!=="draft") return $this->fail("Only drafts can be deleted");
        $offer->delete();
        return $this->ok(null,"Deleted");
    }
}