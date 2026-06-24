<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
* { margin:0; padding:0; box-sizing:border-box; }
body { font-family: DejaVu Sans, sans-serif; font-size:12px; color:#1a1a2e; line-height:1.6; }
.page { padding:40px 50px; }
.header { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:3px solid #2D5BE3; padding-bottom:18px; margin-bottom:24px; }
.company-name { font-size:22px; font-weight:bold; color:#2D5BE3; }
.company-details { font-size:10px; color:#6b7280; line-height:1.5; }
.offer-badge { background:#2D5BE3; color:#fff; padding:6px 16px; border-radius:4px; font-size:11px; font-weight:bold; text-align:center; }
.offer-number { font-size:10px; color:#9ca3af; margin-top:4px; text-align:center; }
.meta-block { margin-bottom:20px; font-size:11px; color:#374151; }
.offer-title { font-size:16px; font-weight:bold; color:#2D5BE3; margin-bottom:16px; text-align:center; border-bottom:1px solid #e5e7eb; padding-bottom:10px; }
.body-text { margin-bottom:14px; font-size:11.5px; color:#374151; }
.details-table { width:100%; border-collapse:collapse; margin:20px 0; }
.details-table th { background:#2D5BE3; color:#fff; padding:8px 12px; text-align:left; font-size:11px; }
.details-table td { padding:8px 12px; border-bottom:1px solid #e5e7eb; font-size:11px; }
.details-table tr:nth-child(even) td { background:#f8f9ff; }
.details-table td:first-child { font-weight:bold; color:#374151; width:40%; }
.salary-table { width:100%; border-collapse:collapse; margin:10px 0; }
.salary-table td { padding:6px 12px; border-bottom:1px solid #f0f0f0; font-size:11px; }
.salary-table td:last-child { text-align:right; font-weight:bold; }
.salary-table .total-row td { background:#2D5BE3; color:#fff; font-weight:bold; }
.terms-section { margin:20px 0; padding:14px; background:#f8f9ff; border-left:4px solid #2D5BE3; border-radius:4px; }
.terms-title { font-size:12px; font-weight:bold; margin-bottom:8px; color:#2D5BE3; }
.terms-list { font-size:10.5px; color:#374151; }
.terms-list li { margin-bottom:4px; }
.signature-section { margin-top:30px; display:flex; justify-content:space-between; }
.sig-block { text-align:center; width:45%; }
.sig-line { border-top:1px solid #374151; margin:40px 0 6px; }
.sig-label { font-size:10px; color:#6b7280; }
.sig-name  { font-size:11px; font-weight:bold; }
.footer { margin-top:30px; border-top:1px solid #e5e7eb; padding-top:10px; text-align:center; font-size:9px; color:#9ca3af; }
.confidential { position:fixed; top:45%; left:15%; font-size:60px; color:rgba(45,91,227,.05); transform:rotate(-30deg); font-weight:bold; z-index:-1; }
</style>
</head>
<body>
<div class="confidential">CONFIDENTIAL</div>
<div class="page">
  <div class="header">
    <div>
      <div class="company-name">{{ config("app.company_name","HireFlow Technologies Pvt. Ltd.") }}</div>
      <div class="company-details">{{ config("app.company_address","5th Floor, Tech Park, Pune, Maharashtra 411001") }}<br>{{ config("app.company_phone","+91 20 1234 5678") }} | {{ config("app.company_email","hr@hireflow.com") }}<br>{{ config("app.company_website","www.hireflow.com") }}</div>
    </div>
    <div>
      <div class="offer-badge">OFFER LETTER</div>
      <div class="offer-number">{{ $offer->offer_number }}</div>
    </div>
  </div>
  <div class="meta-block">
    <div style="margin-bottom:14px">Date: {{ now()->format("d F Y") }}</div>
    <div><strong>{{ $offer->candidate->name }}</strong></div>
    <div>{{ $offer->candidate->email }}</div>
    @if($offer->candidate->phone)<div>{{ $offer->candidate->phone }}</div>@endif
  </div>
  <div class="offer-title">LETTER OF APPOINTMENT</div>
  <div class="body-text">Dear <strong>{{ $offer->candidate->name }}</strong>,</div>
  <div class="body-text">We are delighted to extend this offer of employment with <strong>{{ config("app.company_name","HireFlow Technologies Pvt. Ltd.") }}</strong>. After careful consideration, we are pleased to offer you the position of <strong>{{ $offer->designation }}</strong>@if($offer->department) in the <strong>{{ $offer->department }}</strong> department@endif.</div>
  <table class="details-table">
    <thead><tr><th colspan="2">Employment Details</th></tr></thead>
    <tbody>
      <tr><td>Designation</td><td>{{ $offer->designation }}</td></tr>
      @if($offer->department)<tr><td>Department</td><td>{{ $offer->department }}</td></tr>@endif
      <tr><td>Employment Type</td><td>{{ $offer->employment_type }}</td></tr>
      <tr><td>Work Location</td><td>{{ $offer->work_location ?? "As assigned" }}</td></tr>
      <tr><td>Date of Joining</td><td>{{ $offer->joining_date ? $offer->joining_date->format("d F Y") : "To be confirmed" }}</td></tr>
      <tr><td>Probation Period</td><td>{{ $offer->probation_months }} Month(s)</td></tr>
      <tr><td>Annual CTC</td><td><strong>Rs. {{ number_format($offer->salary_ctc) }} per annum</strong></td></tr>
    </tbody>
  </table>
  @if($offer->salary_breakup)
  <div style="margin:20px 0;">
    <div style="font-size:12px;font-weight:bold;color:#2D5BE3;margin-bottom:8px;">Salary Structure (Monthly)</div>
    <table class="salary-table">
      @foreach(["basic"=>"Basic Salary","hra"=>"HRA","special_allowance"=>"Special Allowance","medical"=>"Medical Allowance","pf"=>"Provident Fund (Employer)"] as $key=>$label)
        @if(isset($offer->salary_breakup[$key]))<tr><td>{{ $label }}</td><td>Rs. {{ number_format($offer->salary_breakup[$key]) }}</td></tr>@endif
      @endforeach
      @if(isset($offer->salary_breakup["total_monthly"]))<tr class="total-row"><td>Total Monthly CTC</td><td>Rs. {{ number_format($offer->salary_breakup["total_monthly"]) }}</td></tr>@endif
    </table>
  </div>
  @endif
  <div class="terms-section">
    <div class="terms-title">Terms & Conditions</div>
    <div class="terms-list"><ol>
      <li>This offer is contingent upon successful background verification.</li>
      <li>You will be on probation for <strong>{{ $offer->probation_months }} months</strong> from your joining date.</li>
      <li>Your employment will be governed by Company policies and applicable labour laws.</li>
      <li>Please submit original educational and experience documents at the time of joining.</li>
      <li>This offer is valid until <strong>{{ $offer->expires_at ? $offer->expires_at->format("d F Y") : "further notice" }}</strong>.</li>
      @if($offer->additional_terms)<li>{{ $offer->additional_terms }}</li>@endif
    </ol></div>
  </div>
  <div class="body-text">Please confirm your acceptance by <strong>{{ $offer->expires_at ? $offer->expires_at->format("d F Y") : "the earliest possible date" }}</strong> by logging into HireFlow and clicking the Accept button.</div>
  <div class="signature-section">
    <div class="sig-block"><div class="sig-line"></div><div class="sig-name">{{ $offer->generatedBy?->name ?? "HR Manager" }}</div><div class="sig-label">Authorised Signatory<br>{{ config("app.company_name","HireFlow Technologies") }}</div></div>
    <div class="sig-block"><div class="sig-line"></div><div class="sig-name">{{ $offer->candidate->name }}</div><div class="sig-label">Candidate Signature<br>(Acceptance)</div></div>
  </div>
  <div class="footer">{{ $offer->offer_number }} | Generated on {{ now()->format("d M Y") }} | {{ config("app.company_name","HireFlow Technologies Pvt. Ltd.") }}</div>
</div>
</body>
</html>