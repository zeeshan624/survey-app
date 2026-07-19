# Web App Changes

Is zip me aapke Next.js project ke liye ye files hain — inhe **exact
usi path** pe apne project me copy/replace karein.

## NAYE FEATURES (is update me):

### A. Folder ka DTS-link status edit karna
- **Naya:** `app/(admin)/folders/[folderId]/edit/page.tsx`
- **Updated:** `app/api/folders/[folderId]/route.ts` (PATCH add hua)
- **Updated:** `app/(admin)/folders/page.tsx` (Edit link)
- Ab kisi bhi live/active survey wali folder ko baad me bhi DTS se link
  kiya ja sakta hai

### B. Master fields lock - sirf DTS ID
- **Updated:** `app/(admin)/surveys/new/page.tsx`
- **Updated:** `app/(admin)/surveys/[id]/edit/page.tsx`
- Ab sirf **DTS ID** locked hai, Feeder ID/Feeder Name/DTS Name ko
  survey banate/edit karte waqt on/off kiya ja sakta hai

### C. DTS Lookup (ek DTS ke sab surveys ka pending kaam ek jagah)
- **Naya:** `app/api/dts-lookup/route.ts`
- **Naya:** `app/(admin)/dts-lookup/page.tsx`
- DTS ID search karo, us DTS se related **saari surveys ka
  pending/completed data** ek page pe dikhega

### D. Employee Master Data (20 employees, Excel + manual add, offline)
- **Naya:** `lib/models/Employee.ts`
- **Naya:** `app/api/employees/route.ts` (list + manual add)
- **Naya:** `app/api/employees/[id]/route.ts` (edit/delete)
- **Naya:** `app/api/employees/import/route.ts` (Excel bulk import)
- **Naya:** `app/(admin)/employees/page.tsx` (admin UI)
- Flutter app me bhi offline cache hota hai ("Master Data Refresh" ke sath)

### Sidebar aur security
- **Updated:** `app/components/AdminSidebar.tsx` (DTS Lookup, Employees links)
- **Updated:** `middleware.ts` — **zaroori:** naye admin pages
  (`/dts-lookup`, `/employees`) ko bhi login-protected banaya, warna
  wo bina login ke khul jate

## Pehle wali updates (location field, field edit, drag-drop, survey edit)
Ye bhi is bundle me shamil hain — pehle wali README history dekhein.

### 1. Field Edit (naam, type, required change karna)
- **Naya file:** `app/(admin)/folders/[folderId]/fields/[fieldId]/edit/page.tsx`
- **Updated:** `app/(admin)/folders/[folderId]/fields/page.tsx` (Edit link add hui)
- Field ka `key` (internal identifier) locked hai — sirf label, type,
  required, options, conditional change ho sakte hain
- Agar field **dusri surveys me bhi** (isi folder ke andar) use ho rahi
  ho, to change wahan bhi lagu hoga (jaisa humne discuss kiya tha)
- Agar type change karein (jaise location → image) to ek confirmation
  warning aayega ke purana data convert nahi hoga

### 2. Drag-and-drop field ordering
- **Updated:** `app/(admin)/surveys/new/page.tsx`
- **Updated:** `app/(admin)/surveys/[id]/edit/page.tsx` (naya, neeche dekhein)
- Ab fields ki row ko mouse se drag kar ke order badla ja sakta hai
  (⠿⠿ handle se), arrows bhi sath maujood hain

### 3. Existing/live survey edit karna (fields add/remove)
- **Naya file:** `app/(admin)/surveys/[id]/edit/page.tsx`
- **Updated:** `app/(admin)/surveys/page.tsx` (Edit link add hui)
- Folder me naye fields add karne ke baad, existing survey (chahe live/
  active ho) me jaake unhe check kar ke **add** kar sakte hain
- Purani fields ko survey se **hata sakte hain** (sirf is survey se link
  tootega — field khud folder me aur dusri surveys me maujood rahegi)
- Purana collected response data is se **kahin nahi hilta** — sirf
  survey ka field-list (structure) update hota hai

## Location (GPS) field — pehle wali update se

Ye bhi is bundle me shamil hai (agar pehle add nahi ki thi):
- `lib/models/SurveyField.ts` — `type` enum me "location" add
- `app/(field)/survey/[surveyId]/[dtsId]/page.tsx` — field-filling form
  me GPS capture button

## Zaroori: koi bhi backend/API route change nahi hui

`PATCH /api/surveys/[id]` aur `PATCH /api/fields/[id]` **pehle se hi**
maujood the aapke backend me — maine sirf inhe use karne wale **admin
UI pages** banaye hain. Koi database schema ya API route change nahi
hui (sirf `SurveyField.ts` ka `type` enum, jo location field ke liye
tha).

## Deploy karne ke baad test karein:
1. Kisi folder me ek field edit karein (label change karein) — confirm
   karein ke uski surveys me heading update ho gayi
2. Ek folder me 2 nayi fields add karein, phir us folder ki purani
   (already published) survey ko edit karke unhe add karein — save
   karein aur confirm karein ke naya form field staff ko dikh raha hai
3. New Survey page par fields ko drag kar ke reorder karein
