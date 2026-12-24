# Limitless Diving Forms

A web app for Limitless Diving & Technical Training's courses: Open Water Diver + Nitrox, Rescue Diver and Divemaster. It opens on a class calendar, publishes upcoming classes to a public page, and turns each course proposal into editable student records.

## What it does

- **Class calendar (the landing page):** plan training classes on a month calendar. Each class has a course, dates (one per class day), time, location, price, seats and a public description. Enroll students straight from a class: they get a course record with the class's dates and location filled in, and the class shows their progress and balance. Mark a class **Show on the public calendar**, then use **Publish calendar** to put it on the public page.
- **Public class calendar (`classes.html`):** a page for students and the public with a month calendar and a card for each upcoming published class (dates, time, location, price, open seats, description, and an "Ask about this class" email link). It never shows student names.
- **Event information page (`event.html?id=<entry>`):** clicking an entry on the class calendar (or on the app's Calendar, for anyone who isn't an Instructor or Admin) opens a page about it: dates, time, place, price, open spots, Min Cert (checked against the member's account, a warning only), the description and, for a class, the course standards. A logged-in member can **join** an Event, Exploration or Tour straight away (up to the seats left) or **start signing up** for a Class. Sign-ups show on the Calendar under **Website sign-ups** and on each entry; **Schedule and enroll** opens Business → Scheduling with the student on that class, ready for the learning agreement. Needs the latest `supabase/schema.sql` (the `event_signups` table). Each new sign-up alerts the instructor by email (and text, if set up) through the `notify-signup` Edge Function; see "Sign-up alerts" in that file's header for the settings.
- **Available classes (`available-classes.html`):** a public page listing every course in the catalog, grouped as Start diving, Keep going, Specialties, Technical diving and Leadership. Each course opens a detail view with a short description, the standards from the 2026 NAUI manual (age, what you need to start, dives, max depth), its next scheduled dates and an "Ask about this course" link. Descriptions live in `ABOUT` in `catalog.js`.
- **Request a class (`request.html`):** a logged-in student picks a course and the days they'd like. Days with a published class or someone else's request show as Taken and can't be picked. A course needs at least one day per 2 open water dives (`minDays` in `catalog.js`), so a 4-dive course needs 2 days. Requests show at the top of the instructor's Calendar, where an Instructor or Admin can **Schedule as a class** (makes a draft class on those days) or **Decline**, with an optional note the student sees. Needs the latest `supabase/schema.sql` (the `class_requests` table).
- **Site maps (`site-maps.html`):** open to everyone. Underwater maps of the dive sites we dive, drawn live from divers' survey data. Each site has a card that opens its map page. The first is the Bonnie Castle Scuba Park survey by Northeast Underwater Explorers (`bonnie-castle-map.html`), brought over from Stephanie Yang's underwatersurvey project: every surveyed line, stake, tie-off, landmark and depth, with zoom, a scale bar in feet and metres, a map key, and a list of landmarks. Tap a line to see its measured length, heading and the surveyors' notes. The survey is in `bonnie-castle-data.js`, made from that project's `data.py` by the scripts in `tools/survey/` (see the README there); `survey-geometry.js` does the same dead-reckoning math as the original program, `survey-map.js` draws the map and `survey-icons.js` has the landmark icons. To add another site, make its data file and `<id>-map.html` page and load the data file in `site-maps.html`.
- **Site map editor:** on a site map, **Edit map** lets the survey crew change it. Tap a stake, tie-off, landmark or line, then **Add a line from here** (type each length, heading and what's at the end, as in the dive notebook; it can finish at a point already on the map and is then stretched to meet it, like the loops), or delete the rest of a run, a whole run or one line, or mark line as removed (it stays on the map in grey). If other runs start from the part being deleted, the editor lists them and asks. Changes show on the map in orange (new) and red (deleted) as you go, and are kept in the browser until sent. Any logged-in member can **Send for approval**; Admins see the suggestions in the editor, preview them on the map, and **Approve and publish** or **Decline** with a note the member sees. Admins' own changes publish straight away. Every published version is kept under **History**, and any of them (or the original survey) can be put back. Needs the latest `supabase/schema.sql` (the `site_maps`, `site_map_edits` and `site_map_history` tables); until a map is first published, its page draws the survey from its data file. The change logic is in `survey-edits.js` (tests: `node tools/survey/test-edits.js`) and the screens in `survey-editor.js`.
- **Nitrox calculator (`nitrox.html`):** open to everyone. Maximum operating depth (PO2 1.2–1.6, with the 1.6 contingency depth), best mix for a depth, equivalent air depth, and oxygen exposure (PO2 and CNS % from the NOAA single-dive limits). Feet or metres, salt or fresh water. MOD and best mix round down, and EAD and CNS round up.
- **Students:** one shared student list for every course: contact info, date of birth, address, emergency contact, medical notes, every certification the student holds (agency, certification, number and date; pick from the course list or type any other), and the courses each student is in.
- **All courses:** the full catalog of NAUI, NAUI Technical and TDI courses students can enroll in, grouped by agency, with each NAUI course's minimum age, prerequisites, required open water dives and maximum depth from the 2026 NAUI Standards and Policies Manual. TDI courses get the same details from TDI Standards and Procedures, Part 2: Diver Standards (version 0126). Edit any of them under **Settings → Course standards**. Every course can be picked when you add a class to the calendar or enroll a student. Courses without a full skill matrix still get a prerequisite checklist, dive log, payments, sign-off and a proposal.

- **Open Water records:** each enrollment links to a student and holds the training dates, open water site and notes. A course-profile tracker and gauges show progress at a glance.
- **Required skill matrix:** the NAUI Open Water skills (checked against the 2026 NAUI Standards), with Confined and Open Water status (IP / PR / R), Pass, and initials.
- **Final evaluation:** the 8 emergency and final performance skills, with status, date and initials.
- **Dive log:** four open water dives (date, site, depth, duration, gas, notes, initials).
- **Remediation plan:** add as many corrective-plan items as you need.
- **Payment:** deposit and balance tracking, extra training charges, and the balance due.
- **Sign-off:** the student acknowledgment, with signature dates.
- **Rescue Diver:** the 28-skill Rescue matrix (Confined IP / PR, then M in open water), a prerequisite checklist (Open Water cert, age, CPR / First Aid / EO2 before the card is issued, gear), the Sept 12–13 Lake Hydra schedule, two open water dives, and the Rescue proposal with lake-ticket logistics and Venmo payment.
- **Divemaster:** the Divemaster matrix (Practiced IP / PR, then M when evaluated for the record), including NAUI's leadership swim, skin and scuba skills as separate rows, a prerequisite checklist (age 18, 60 dives / 30 hours, certifications, leadership CPR, medical approval, gear), five self-paced phases, an activity log, and the Divemaster proposal.
- **Proposal:** a print-ready proposal for each student, filled in with their name, dates, matrix results and fees. Use **Print / save as PDF**.
- **Class paperwork in the Student portal:** once a student is enrolled in a class (and linked to a Student portal account), their **My training** card lists the forms that class needs, with Open and Download links to the PDFs in `forms/`. The forms come from the class setup's **Agency** (Business → Classes; NAUI, TDI or Both), falling back to the course's agency. TDI classes get the TDI General Liability Release and the Diver Medical Participant Questionnaire; TDI students under 18 on the first class day (from the date of birth in Students) also get the TDI Notice to the Minor Child's Natural Guardian, and when no birth date is on file it's listed as "Only if you're under 18". NAUI recreational classes get the NAUI Release of Liability and the same medical questionnaire. NAUI Technical classes get the NAUI Technical Release of Liability and the medical questionnaire. The Classes page shows the same list under **Student paperwork**. To add or change forms, put the PDF in `forms/<agency>/` and edit `FORMS` and `SETS` in `paperwork.js`. No database change is needed.
- **Scheduling (Business → Scheduling, Instructors and Admins):** put a student on a class, event, tour or coaching session and make their learning agreement on the same screen. Pick the student (from Students, or a Student portal account, which adds them to Students), then pick any Calendar entry or a Coaching and tours listing (give those a date, time, location and fee here). Scheduling a student on a Class also enrolls them, like Enroll on the Calendar. To schedule them on something that isn't on the Calendar yet, use **+ Create a new…** (Class, Event, Tour…): the Calendar's own form opens right there (course, dates, time, location, price, seats, Min Cert for events), and **Save and schedule** adds it to the Calendar as a draft and puts the student on it. **Edit this class** opens the same form for an existing entry. **Make agreement** fills in the best template for that event (one for that course, then that kind of event, then "Anything") with the student's details, the event and the course standards. The class template follows the Open Water proposal and takes each course's wording from its Settings, so it works for every course. Edit the text for one student, then **Print / save as PDF**; signature lines for the student, a parent or guardian (under 18) and the instructor are added. **Agreement templates** lets you edit, add, duplicate or load templates from a text file, with a list of the `{{placeholders}}` you can use. Schedules and templates are kept in this browser like invoices; no database change is needed.
- **Invoices:** build invoices in the J Lichner Dive Invoice layout. Start blank or from a student's record (name, contact, course fee, extra charges and payments received), edit every field, add saved items like TDI eLearning, mark paid, and print or save as PDF. **Invoice settings** holds the header, numbering, payment terms and saved items.
- **Program settings:** change the price, deposit %, contact details, program structure and all of the proposal text.

## Student accounts

Students can create their own account at `account.html` (the **Student portal** button links to it). On their account page they add a **profile photo** and keep their **name, mailing address (street, city, state, zip), phone number, emergency contact (with phone) and current certifications** up to date, see the training progress you share with them, and see upcoming classes, with the ones they're enrolled in marked.

Staff use the **Admin Log in** button in the header (next to the dive flag). Instructors and Admins sign in there to:

- see every student account and **link** it to a student in your Students list (or add them as a new student). Linking copies their details in.
- **Share progress**: each linked student sees their course dates, skills mastered, dives logged and balance due. Medical notes, your notes and other students are never sent.

**Four levels of access**, enforced by row-level security in the database (`supabase/schema.sql`), not just on screen:

| Level | Can |
| --- | --- |
| **Student** (everyone who signs up) | See and edit only their own details; see only their own progress; see the class calendar. |
| **Dive Master** | Also see every student's contact, emergency contact, certifications and progress (read only). |
| **Instructor** | Also edit student details, link accounts, share progress and publish the class calendar. |
| **Admin** | Also give and remove staff roles (**Admin Log in → Staff and roles**). |

Nobody can raise their own level from the website, and an Admin can't change their own role (another Admin has to).

Your course records, invoices and settings in this app still live only in the browser you use them in, so they aren't behind a login. Only the online data (accounts, shared progress, the online calendar) is.

### Turning on student accounts (one time, about 15 minutes)

1. **Create a Supabase project.** Go to [supabase.com/dashboard](https://supabase.com/dashboard), sign in (GitHub sign-in is fine), and click **New project**. Name it `limitless-diving`, choose a database password (save it somewhere safe), pick the region closest to you, and click **Create**. The free plan is enough.
2. **Create the tables.** In the project, open **SQL Editor** in the left menu, click **New query**, paste everything from [`supabase/schema.sql`](supabase/schema.sql), and click **Run**. You should see "Success".
3. **Point sign-in emails at your site.** Open **Authentication → URL Configuration**. Set **Site URL** to `https://limitless-diving.com/account.html`, and under **Redirect URLs** add `https://limitless-diving.com/**` and `https://www.limitless-diving.com/**`. This is where the "confirm your email" and "reset password" links send students.
4. **Connect the website.** Open **Project Settings → API Keys** and copy the **Publishable key**, then **Project Settings → Data API** and copy the **Project URL**. In this repository, edit [`supabase-config.js`](supabase-config.js) on GitHub (pencil icon), paste both between the quotes, and commit. These two values are meant to be public; the security rules protect the data. Never paste the **secret** (service role) key anywhere in this site.
5. **Make yourself the Admin.** Open `account.html` on your site and create an account with your own email (confirm it from your inbox). Then in the **SQL Editor**, run (with your email):

   ```sql
   insert into public.staff_roles (user_id, role)
   select id, 'admin' from auth.users where email = 'you@example.com'
   on conflict (user_id) do update set role = 'admin';
   ```

6. In the app, click **Admin Log in** and sign in with that account. Give Dive Masters and Instructors their roles under **Staff and roles** (they sign up as students first). Send students the link shown there.

Supabase sends the sign-up and password emails itself. Its built-in email is limited to a few emails an hour, which is fine to start. If many students sign up at once, add your own email sender under **Authentication → Emails → SMTP Settings**.

### Updating the database after an app update

When an update changes `supabase/schema.sql` (for example, the split mailing address and profile photos), copy the whole file into **SQL Editor → New query** again and click **Run**. It's safe to run any number of times and keeps existing accounts and data.

Profile photos are kept in a private storage bucket called `avatars`, which the schema creates. Students can only add, change or remove their own photo, and only staff (Dive Master and up) can see other people's photos. Photos are cropped square and shrunk to 512px before upload.

### Emailing students from the site

Instructors and Admins can write and send an email without leaving the site. It goes out from **Jamie at Limitless Diving &lt;jamie@limitless-diving.com&gt;**, and when a student replies, the reply goes to **jamie@limitless-diving.com** (the IONOS mailbox, or wherever that address forwards).

- **One student:** Records → Students, pick someone, click **Email**.
- **A whole class:** open the class on the Calendar and click **✉ Email this class** (under the student list).
- **A group:** in Records → Students, search or pick a level (for example "Students"), then **✉ Email this list**.
- **A class request:** click the student's email on a request.

Each person gets their own copy, so nobody sees anyone else's address. Up to 50 people per send and 100 emails a day (Resend's free plan; the copy to yourself counts). **Use my email app instead** in the box opens your normal email app with everyone in Bcc. Dive Masters see the Email button but it opens their own email app.

**Turning it on (one time, about 10 minutes):**

1. **Make a sending key in Resend.** Sign in at [resend.com](https://resend.com) → **API Keys** → **Create API key**. Name it `site emails`, set **Permission** to **Sending access**, **Domain** to `limitless-diving.com`, then **Add**. Copy the key (it starts with `re_`). Don't paste it anywhere else, including chat or this repository.
2. **Store it in Supabase.** In your Supabase project (the one in `supabase-config.js`): **Edge Functions → Secrets** → add a secret named `RESEND_API_KEY` with the key as its value → **Save**.
3. **Add the sending function.** **Edge Functions → Deploy a new function → Via Editor**. Name it exactly `send-email`. Delete the sample code, paste everything from [`supabase/functions/send-email/index.ts`](supabase/functions/send-email/index.ts), and click **Deploy function**.
4. **Turn off "Verify JWT"** for `send-email` (open the function → **Details** → **Function configuration** → switch off **Enforce JWT verification** (may be labelled "Verify JWT") → **Save**). The function checks the sign-in and the Instructor/Admin level itself.
5. **Update the database:** run the latest `supabase/schema.sql` (adds the `email_log` table that keeps count of the daily limit; it stores only the subject and how many people, never addresses or messages).
6. Test: sign in with **Admin Log in**, open your own account in Records → Students, click **Email**, and send yourself a short message.

**If it says "Not sent":** open `https://tohabfygfsvcntarmfck.supabase.co/functions/v1/send-email` in a browser tab. `{"error":"Use POST."}` means the function is running fine. "Requested function was not found" means the name isn't exactly `send-email`. "Missing authorization header" or "Invalid JWT" means Verify JWT is still on. "BOOT_ERROR" or "WORKER_ERROR" means the pasted code didn't load, so paste it again and deploy. The function's **Logs** tab in Supabase shows the details of each send.

### Deactivate, reactivate or delete an account

Admins see an **Account** section at the bottom of each person in **Records → Student accounts**:

- **Deactivate account** switches the login off. They can't sign in, and a sign-in they already have stops working within the hour. Everything on their account is kept, and the list shows a **Deactivated** badge.
- **Reactivate account** switches it back on. They sign in with the same email and password as before.
- **Delete account…** asks once more, then removes the account for good with everything tied to it (profile, photo, course progress, learning agreements, sign-ups, class requests, dive log, dive sites and site map photos). It can't be undone. The course record in this browser stays, just unlinked.

Admins can't do this to their own account. It runs through the `manage-account` Edge Function, because only Supabase's service role may switch logins off or delete them.

**Turning it on (one time, about 5 minutes):**

1. **Edge Functions → Deploy a new function → Via Editor**. Name it exactly `manage-account`. Delete the sample code, paste everything from [`supabase/functions/manage-account/index.ts`](supabase/functions/manage-account/index.ts), and click **Deploy function**. No secrets to add: Supabase gives it the service role key by itself.
2. **Turn off "Verify JWT"** for `manage-account` (open the function → **Details** → **Function configuration** → switch off **Enforce JWT verification** → **Save**). The function checks the sign-in and the Admin level itself.
3. **Update the database:** run the latest `supabase/schema.sql` (the list then shows who is deactivated).

To change the sender or reply address later, add the secrets `FROM_EMAIL` (for example `Jamie at Limitless Diving <jamie@limitless-diving.com>`) and `REPLY_TO`. The sender must be on the domain verified in Resend.

### Email groups and opting out

**Business → Email groups** (Instructors and Admins) emails members about an exploration trip, a new class or news. Tick groups (everyone, a level, a calendar entry they signed up for, a course record, a certification they hold, a site maps level), then tick or untick single people. Records → Student accounts → **Email this list** opens it with that list picked. Each person gets their own copy; `{name}` in the message becomes their first name, and every email ends with that person's own unsubscribe link (plus the List-Unsubscribe header, so Gmail and others show an Unsubscribe button).

Members choose in the **Student portal → Email from Limitless Diving → Opt out of email** (and can turn it back on there). The unsubscribe link opens `unsubscribe.html`. Anyone who opted out, or hasn't confirmed their email, is left out automatically. Opting out never stops personal emails such as learning agreements.

Resend's free plan allows 100 emails a day, so bigger lists go out 50 at a time and, if the day's limit runs out, the rest are kept in that browser with a **Send the rest** button.

Setup: run the latest `supabase/schema.sql` (adds `email_prefs`, `email_audience()`, `promo_recipients()`, `set_email_opt_out()`, `email_unsubscribe()`), then paste the new `supabase/functions/send-email/index.ts` into the `send-email` function and deploy it (Verify JWT stays off).

### Learning agreements students sign online

In **Business → Scheduling**, once a learning agreement is made for a student, step **4 · Student signs it** has **Send to <name> to sign**. It puts the agreement in the student's **Student portal** and opens a ready-written email (from jamie@limitless-diving.com) with a link straight to it. The student logs in, reads it, types their name (and a parent or guardian's name if they're under 18), ticks the box and presses **Sign**. Then they can print it or save it as a PDF. Scheduling shows "Waiting for signature" and then "Signed", and its preview and printout show the signature.

- The student needs a portal account linked to their Students record (pick their account in Scheduling step 1, or link it under Records → Students: click their name, then Link under Course records).
- Change the wording after sending? Press **Send the updated agreement**. **Email again** sends a reminder. **Take it back** removes it from their portal.
- Once signed, the wording they signed is locked; nobody, staff included, can change it or the signature.
- Needs the latest `supabase/schema.sql` (the `agreements` table and `sign_agreement`).

### The class calendar, online

Once you're signed in as the instructor, **Publish calendar…** shows **Publish online now**. It updates the public page right away, with no `classes.json` to upload. The public page reads the online calendar once you've published there, and uses `classes.json` until then.

## Where data is stored

Your records (students, courses, invoices, classes) are saved in the browser you use (localStorage). Nothing is sent to a server, except what students enter in their own accounts and what you choose to share or publish online (see Student accounts above). To back up or move your data to another computer, use **Export backup** and **Import**.

## Publishing classes

The instructor app saves everything in your browser, so publishing works through one file, `classes.json`, which the public page reads:

1. In **Calendar**, open each class you want to show and tick **Show on the public calendar**.
2. Click **Publish calendar…**, check the list, and click **Download classes.json**.
3. Upload that file to this repository ([Upload files](https://github.com/jlichner/limitless-diving-forms/upload/main)), replacing the old one, and commit.
4. In about a minute it's live at `https://limitless-diving.com/classes.html`.

Republish whenever classes change or students enroll, so the open seats stay current. Classes drop off the public page by themselves once their last date has passed. The file holds only class details and the contact info set on the Publish page.

## Running it

It's a static site with no build step. Open `index.html` in a browser, or publish it with GitHub Pages:

1. Go to **Settings → Pages** in this repository.
2. Under **Build and deployment**, choose **Deploy from a branch**, then pick `main` and `/ (root)`.
3. Save. The site will be at `https://jlichner.github.io/limitless-diving-forms/`.
4. **Custom domain (limitless-diving.com, registered at IONOS).** In IONOS DNS, add four **A** records for `@` pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`, and a **CNAME** for `www` pointing to `jlichner.github.io`. Leave the Resend email records (`resend._domainkey`, `send`, `_dmarc`) alone. Then in **Settings → Pages**, enter `limitless-diving.com` as the custom domain, save, and tick **Enforce HTTPS** once it's offered. The old github.io address forwards to the new one automatically.

Note: if this repository is public, anyone can see the code and the default contact details in `app.js`. Student data is never in the repository.

## Visitor analytics

Every page loads `analytics.js` in its `<head>`, which sends page views to PostHog (US cloud) for traffic numbers: visits, pages, referring sites, countries and devices. See them in PostHog under **Web analytics**. Only page views and page leaves are sent. Clicks, typed text and session recordings are off, visitors stay anonymous, and sign-in, unsubscribe and other tokens are removed from every URL before it's sent. Nothing is sent when the site is opened from a file or `localhost`. Add a new page's `<script src="analytics.js?v=…"></script>` before `</head>` so it's counted too.

## Adding a course

The course list lives in `catalog.js` (one line per course: agency, name, and the standards). Add a course there and it shows up on **All courses**, in the calendar and in the enroll pickers right away. To give a catalog course a full skill matrix, register it as below with the same `id`.

Courses live in a registry in `app.js`. Rescue Diver and Divemaster are added this way in `courses.js`. To add one, load a script after `app.js` that calls:

```js
LD.registerCourse({
  id: "rescue", name: "Rescue", fullName: "NAUI Rescue Scuba Diver",
  skills: [["Domain", "Required performance objective"], ...],
  final: [["Domain", "Objective"], ...], finalTitle: "Final Evaluation",
  schedule: ["Day 1 — ...", "Day 2 — ..."], dives: 2, siteLabel: "Open water site",
  defaults: { /* proposal settings, same keys as Open Water's */ }
});
```

The course gets its own tab, roster, records, settings (`state.programs[id]`) and proposal. Students enroll from the Students tab.

Optional fields (defaults in `registerCourse`): `cols` (`"three"` for Confined / Open water / Pass, or `"two"` for a status column then M), `colLabels`, `key`, `skillHint`, `unit` and `structCols` (Day or Phase), `prereqs` (a per-student checklist: `{ k, label, detail, type }`), `diveTab`, `diveTitle`, `alwaysRecords` and the roster depth scale (`midDepth`, `maxDepth`). Proposal settings can also include `schedule`, `hours`, `location`, `payment`, `paymentUrl`, `feeLabel`, `depositPurpose`, `balanceDue`, `logisticsTitle`, `logistics`, `logisticsCallout`, `logisticsLink`, `prereqs`, `topics`, `matrixTitle`, `matrixIntro` and `costRows`; empty ones are left out of the proposal. A day's `date` fills that date in for each new enrollment.

## Data shape (localStorage key `limitless-ow-v1`)

- `students`: the shared student list (`id, name, email, phone, dob, address, emergencyName, emergencyPhone, emergencyRel, medical, certs, notes, accountId`). `certs` is a list of `{ agency, level, number, date }`, the same shape as a student account's certifications; older backups with a single `certAgency / certLevel / certNumber` are converted on load. `accountId` links a student to their online account.
- `enrollments`: one per student per course (`id, studentId, course, dates, location, notes, skills, final, dives, remed, pay, ack`).
- `program`: Open Water settings. `programs[courseId]`: settings for the other courses.
- `classes`: calendar classes (`id, course, title, dates[], time, location, price, seats, notes, published`). An enrollment's `classId` links it to its class.
- `calendarSettings`: the public page's heading, introduction and contact details.
- `invoices`, `invoiceSettings`: invoices.

Backups from the first version are converted automatically on import.

## Search engines (SEO)

- `robots.txt`, `sitemap.xml` and `llms.txt` live at the site root. Add new public pages to `sitemap.xml`.
- The Home page is copied into `index.html` as plain HTML so crawlers that skip JavaScript can read it. After changing `home.js`, run `node tools/prerender-home.js`.
