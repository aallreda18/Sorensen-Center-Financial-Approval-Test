# Sorensen Center Financial Approvals

Static HTML/CSS/JavaScript site for purchase requests and approval reports. The site opens on a sign-in page. Use the Supabase form for a real BYU account, or choose/create a browser-only demo profile.

## Files

- `index.html` — sign-in landing page, dashboard, reports, notifications, and settings
- `styles.css` — responsive styling and Sorensen Center identity
- `app.js` — demo profiles, Supabase Auth, requests, reports, in-app notifications, and browser preferences
- `assets/sorensen-center-logo.webp` — logo file included in the bundle; the page also embeds it so GitHub Pages shows it without this asset path
- `supabase-schema.sql` — tables, roles, RLS policies, and workflow RPCs

## Demo profiles

The sign-in page includes Student Employee, Supervisor, and Admin Team examples. Use **Make a demo account** to add a local profile with a name, role, and team; remove custom profiles with the × control next to the profile. Custom profiles are stored in this browser's local storage. Demo requests and actions are temporary sample data; demo profiles are not Supabase users and do not sync between devices.

The student dashboard has a shorter menu. Its **My Reports** tab can filter by team, supervisor status, receipt status, date range, and search term. Select **Details** on a report to view its fields.

## Supabase setup

1. Open the Supabase project at `https://supabase.com/dashboard/project/ahoqlvdnboibvkkkwtmf`.
2. In **SQL Editor**, run `supabase-schema.sql`.
3. In **Authentication → Providers**, enable Email. Set the Site URL and redirect URL to the website address where you host these files. Include that exact URL in Authentication → URL Configuration → Redirect URLs; signup links return to the current website page.
4. Sign up on the site's sign-in page with an `@byu.edu` address. New profiles begin pending approval.
5. Approve the initial administrator in SQL Editor. Replace the email with the account used at signup:

   ```sql
   update public.profiles
   set role = 'admin_supervisor', status = 'approved'
   where email = 'your.name@byu.edu';
   ```

6. Assign supervisors to teams after their accounts are approved:

   ```sql
   insert into public.supervisor_teams (team, supervisor_id)
   select 'Communications', id from public.profiles
   where email = 'supervisor.name@byu.edu';
   ```

`app.js` contains the project's publishable key, which is intended for browser use. Never add a Supabase `service_role` or secret key to frontend files. Keep RLS enabled.

## Notifications and settings

The Notifications page builds an in-app feed from requests visible to the signed-in profile. Preferences and notification read status are saved in Supabase. The app does not store application data in local storage. Settings saves in-app notification types. The interface is English. Email delivery is not connected.

## GitHub Pages

Upload `index.html`, `styles.css`, `app.js`, `README.md`, `supabase-schema.sql`, and the `assets` folder to the repository root. Publish the root of the default branch. The Sorensen Center mark is embedded in `index.html`, so it still displays if the asset folder is omitted.

## Removing demo accounts later

Remove the `DEMO_ACCOUNTS` and custom demo profile helpers, the `demoAccountArea` and `demoCreateForm` UI, their click handlers, and the local-only request branch in `saveRequest()` from `app.js`. Remove the demo account controls from the sign-in page. Keep the role-specific layouts and Supabase sign-in flow for real users.

## Current limits

Supabase sign-in, profile lookup, request submission, RLS-filtered reads, and Realtime refresh are wired to the supplied project. The Supabase host was not reachable from the workspace to apply or verify the schema. Email notifications, receipt uploads/OCR, user administration, and request form administration are not connected. Supervisors can review requests and admins can reconcile approved expenses from the reports screen.
