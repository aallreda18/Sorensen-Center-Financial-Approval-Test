# Sorensen Center Financial Approvals

A static HTML/CSS/JavaScript site with a Supabase Auth connection, approval-request storage, and live request refreshes. The site includes three temporary, browser-only demo accounts for testing: Jordan Davis (Student Employee), Cameron Lee (Supervisor), and Taylor Grant (Admin Team). Demo requests stay local to the browser; real access roles come from approved Supabase profiles and row-level security.

## Files

- `index.html` — page layout and request/account forms
- `styles.css` — responsive styling and Sorensen Center identity
- `app.js` — demo experience, Supabase authentication, request submission, and Realtime subscription
- `assets/sorensen-center-logo.webp` — provided Sorensen Center logo
- `supabase-schema.sql` — tables, approval states, role helpers, RLS policies, and workflow RPCs

## Supabase setup

1. Open the Supabase project at `https://supabase.com/dashboard/project/ahoqlvdnboibvkkkwtmf`.
2. Open **SQL Editor**, run the full `supabase-schema.sql` file, and confirm it succeeds.
3. In **Authentication → Providers**, enable Email. Set the site URL and redirect URLs to the website URL where you host these files.
4. Create an account through the website with an `@byu.edu` address. New profiles are assigned the `student_employee` role and `pending` status.
5. After your first account exists, approve the initial administrator in the SQL Editor. Replace the email with the exact BYU email used at signup:

   ```sql
   update public.profiles
   set role = 'admin_supervisor', status = 'approved'
   where email = 'your.name@byu.edu';
   ```

6. Assign a supervisor to a team after their account has been approved. Replace the email and team as needed:

   ```sql
   insert into public.supervisor_teams (team, supervisor_id)
   select 'Communications', id from public.profiles
   where email = 'supervisor.name@byu.edu';
   ```

The student dashboard uses a shorter navigation, a personal request summary, and a dedicated Reports tab with team, status, receipt, date, and search filters. Each report opens a detail view. The browser client uses the Supabase project URL and publishable key in `app.js`. A publishable key is intended for browser use; keep row-level security enabled and never put a Supabase `service_role` or secret key in client code. The SQL policies limit request reads to the requester, assigned team supervisors, and administrators. Request decisions and reconciliation use database functions with role checks.

## GitHub upload

Upload the project files and the `assets` folder to the repository root. For GitHub Pages, set the publishing source to the root of the default branch. For another static host, publish the same root files. Do not publish a folder that omits `assets/sorensen-center-logo.webp`.

## Removing demo accounts later

When testing is complete, remove the `DEMO_ACCOUNTS` object, the `demo-account-area` markup and associated click handlers, and the local-only branch in `showDemoAccount` / `saveRequest` from `app.js`. Keep the Student, Supervisor, and Admin Team access layouts for real approved accounts.

## Current scope

Live sign-in, approved profiles, request creation, RLS-filtered request reads, and Supabase Realtime request refreshes are wired in the client. Demo identities and their sample requests are browser-only and are not created as Supabase users. Email notifications, receipt image storage/OCR, language translation, admin editing screens, and a full approval/reconciliation interface still need implementation. Apply the SQL first; this workspace cannot reach the Supabase host to verify the project key or execute the schema on your behalf.
