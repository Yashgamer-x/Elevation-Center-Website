# The Elevation Center: member website

The website for Connecticut Manufacturing Ambassadors: the public home page, joining, signing in, the member dashboard, settings, the
Ambassador Toolkit and the admin Members, Contacts and Events screens. Built with React Router (server-side rendering), Vite and
Tailwind CSS.

The website stores no member data itself. Everything goes through the Spring Boot API in the `ElevationCenter`
project, which keeps the data in MySQL.

## Run locally

1. Start the Spring Boot API (`ElevationCenter`) on port 8080.
2. Start the website:

       npm install
       npm run dev               # http://localhost:5173

With no `.env` file the website calls the API at `http://127.0.0.1:8080`, so nothing needs to be set locally.

## Settings

| Variable | What it is | Default |
|---|---|---|
| `VITE_API_URL` | Address of the Spring Boot API: scheme and host (and port if needed), without a trailing slash or `/api/v1`. Example: `https://api.example.edu` | `http://127.0.0.1:8080` |

Copy `.env.example` to `.env` (local) or `.env.production` (read by `npm run build`) and set the value.

- Only variables that start with `VITE_` reach the website's code. A variable named `API_URL` would be ignored.
- The value is written into the JavaScript at build time, so build again after changing it.
- Anyone can read it in the browser, so never put a secret in a `VITE_` variable.

## Tests

    npm test                  # once
    npm run test:watch        # again on every change

The tests in `tests/` render the real pages against a fake API (`tests/helpers.jsx`), so they need no server and never
read a `.env` file.

## Deploy

    npm run build             # with VITE_API_URL set
    npm start                 # serves build/ on port 3000

The API only answers browsers from addresses it allows (CORS, in `ApplicationConfiguration` of the API). It allows
`http://localhost:5173` today, so add the website's real address there before going live.

## Pages

| Path | Page | Who |
|---|---|---|
| `/` | Public home page. It has a section where people join (`/#join`, three steps: details, options, confirm) and sign in (`/#signin`), followed by the contact address (`/#contact`) | Everyone |
| `/ambassadors` | The members who agreed to be listed: name, occupation, and employer or school | Everyone |
| `/events` | Upcoming events, soonest first, cancelled ones marked | Everyone |
| `/events/:eventId` | One event: details, registering and cancelling. Keeps working after the event | Everyone; active Ambassador and Ambassador Plus members register |
| `/accessibility` | What we aim for in accessibility, and how to report a barrier | Everyone |
| `/signin` | Redirects to `/#signin` | Everyone |
| `/reset-password#token=...` | Choose a new password. Reached from the link in the reset email; "Forgot your password?" on the sign-in form sends it | Everyone |
| `/verify-account#token=...` | "Did you register?": confirm or delete a new account. Reached from the link in the verification email | Everyone |
| `/dashboard` | Account, membership, profile and toolkit card; "Choose your membership" for new members, "Upgrade your membership" for the Free tier, "Finish your profile" when member details are missing | Signed in |
| `/settings` | Account details, preferences, change password, the devices you are signed in on, delete account | Signed in |
| `/toolkit` | The Ambassador Toolkit | Active Ambassadors and Ambassadors Plus, admins |
| `/admin/members` | Member list with search and filters (status, tier, occupation, interests and permissions); mark dues paid | Admins |
| `/admin/contacts` | Members who agreed to be contacted and what they are interested in, with search, filters and sorting; record each contact | Admins |
| `/admin/members/:userId` | One member: account, membership, contact and event history, profile, actions | Admins |
| `/admin/events` | Every event, latest first, with how many registered | Admins |
| `/admin/events/new` | Create an event | Admins |
| `/admin/events/:eventId` | Change, cancel or delete an event | Admins |
| `/admin/events/:eventId/registrations` | Who registered for an event, with a search, and check-in on the day | Admins |

**Everyone signs up the same way.** The join form asks for the person's details and options, never for a tier or a
payment. Once the account is confirmed, the member signs in and chooses a membership on the dashboard.

**Tiers.** There is no student membership. Students are a member type, not a tier.

| Tier | Price | Starts | Toolkit |
|---|---|---|---|
| Free | $0, no end date | As soon as it is chosen | No |
| Ambassador | $50 for 12 months | When an admin marks the dues paid | Yes |
| Ambassador, University of New Haven | Free for 12 months | As soon as it is chosen | Yes |
| Ambassador Plus | $75 for 12 months, for everyone | When an admin marks the dues paid | Yes |

University of New Haven means an address ending in `@newhaven.edu` (professors and staff) or `@unh.newhaven.edu`
(students). Students of other colleges pay. Free members can upgrade from their dashboard.

## How it works

- `app/api/`: the API address (`config.js`) and the fetch helper (`request.js`).
- `app/auth/`: sign in, sign up and the calls for membership, profile, toolkit and admin. The access and refresh
  tokens are kept in the browser's `localStorage`. The access token lasts 15 minutes; the site renews it with the
  refresh token when it runs out, or once when a call gets a 401, and retries.
- `app/components/landing/`: the home page, one component per section. `AccountSection.jsx` holds the join and sign-in
  forms. Its styles are in `landing.css`, all nested under `.landing` so they never reach the signed-in pages. It has
  its own palette and loads its fonts from Google Fonts.
- `app/components/Icon.jsx`: Google Material Icons drawn as inline SVG. The site uses these instead of emoji.
- The signed-in pages' colours come from the Ambassadors logo: navy `#14213D`, copper `#B87333` / `#A8541F`, light copper `#EBA672`,
  cream `#F7F3EC`.

## Account verification

New accounts are off. Nobody can sign in to one until the owner of the email address confirms it.

1. The join form sends the account and the profile in one call, then shows "Check your email".
2. The API emails a link: `/verify-account#token=...`. It works once, for 24 hours.
3. The page asks "Did you register?". Opening it changes nothing, because mail programs open links to scan them.
   - **Yes, this was me:** the account is enabled. The member signs in and chooses a membership.
   - **No, delete it:** the account is deleted and the address is free again.
4. If nobody answers, the account stays off.

Signing in to an account that is not confirmed yet shows why and offers "Send a new link". An account gets at most 3
links an hour, including the first one. Further requests look the same, but nothing is sent.

**Memberships without dues.** Free, and Ambassador for a confirmed University of New Haven address, start as soon as they
are chosen and show "Free" as their dues. The API decides who pays (`MembershipServiceImplementation`); `priceFor` in
`app/data/joinOptions.js` only chooses the price shown, so change both together.

**Accounts from before this feature** stay enabled. Their address was never confirmed, so they do not get the free
Ambassador membership by themselves.

Settings, testing without real email and the 3-an-hour limit work as described under [Password reset](#password-reset).
In the API log, look for `Verification link sent to ...` and `Verification email could not be sent to ...`.

## Password reset

1. "Forgot your password?" on the sign-in form opens a small form that asks for the email address.
2. The API answers "Check your email" for every address, so the page never shows who has an account.
3. If an active account uses that address, the API emails a link: `/reset-password#token=...`. It works once, for
   30 minutes. The token is after the `#`, so it never reaches the website's server.
4. On `/reset-password` the member chooses a new password, with the same rules as at sign-up.
5. After a reset, the account's other reset links stop working and every device is signed out right away, this browser
   too.

Changing the password in Settings also ends any open reset links. A link that is wrong, expired or used shows "This link
does not work", with a button to ask for a new one.

**Limits.** An account gets at most 3 links an hour. Further requests still show "Check your email", but nothing is sent.

**Settings.** The website needs none. The API needs these in its `.env`, and its `.env.example` lists them:

| Name | What it is |
|---|---|
| `WEBSITE_URL` | This website's address, used in the link. `http://localhost:5173` when running locally |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_TLS` | The Amazon SES SMTP server, port 587, `true` |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | SES SMTP credentials |
| `MAIL_FROM` | `ambassador@newhaven.edu`, optionally with a name. SES refuses any other sender |

**Testing without real email.** Leave the `MAIL_` settings out of the API's `.env` and run a local test inbox such as
[Mailpit](https://mailpit.axllent.org/). The API then sends to `localhost:1025`, and the email, with its link, shows up in
Mailpit's page at `http://localhost:8025`. Nothing leaves your computer. `npm test` covers the pages with a fake API and
sends nothing.

**Reading the API log.**
- `Password reset link sent to ...`: the mail server accepted the email.
- `Password reset email could not be sent to ...`: it failed, and the reason follows. The link is deleted, so it
  does not count towards the limit.
- `Password reset requested for an address without an active account`: no email was sent.

**Known limits.**
- Email from `ambassador@newhaven.edu` to that same address never arrives. The admin account uses that address, so its
  reset link will not arrive either. Keep the admin password safe, or change it from Settings while signed in.
- Reset links only go to confirmed accounts, but the verification email goes to whatever address was typed at sign-up. A
  mistyped one can bounce, and bounces count against the university's shared SES account.
- The flow is drawn in `authentication_flows.drawio` in the API project's `docs/development/`.

## Ambassador page

`/ambassadors` shows a card for each member who agreed to it, 24 at a time, from `GET /api/v1/ambassadors`. A card has the
name, the occupation ("I am a" on the join form) and the employer, school or organization. Emails are never sent to it.

**Who is on it.** The API decides: members who ticked "List me on the Ambassador page" and have an active Ambassador or
Ambassador Plus membership. They disappear as soon as they untick it or the membership runs out.

**What they agreed to.** The text under that checkbox (`LISTING_HINT` in `app/data/joinOptions.js`) is the member's
permission, so it has to name everything a card shows. Members who ticked it when it only mentioned their name are shown
by name only, until they tick "Also show my occupation..." in Settings. To show something new on the cards, ask for it the
same way first.

## Contacts

`/admin/contacts` lists everyone who agreed to be contacted and introduced, which joining requires. Accounts that are locked or not
confirmed yet are left out. The join form promises that we contact people only about the options they check, so the page
shows those for each person.

**Emailing.** The website sends nothing itself. "Email" opens a new message in the admin's own email app. "Copy email
addresses" copies everyone who matches the filters, on all pages; paste them into Bcc, so members do not see each other's
addresses.

**Recording a contact.** After an email or a call, "Record contact" saves the day (Connecticut
time), how, and an optional note, together with the admin's name. The list can then be sorted by the last contact, or show
only people not contacted ever, in 30 days or in 90 days. A member's page in the Members screen has their whole contact
history, where a mistake can be deleted. Deleting a member's account deletes their history too.

## Events

Admins create events on `/admin/events/new`. Everyone can see them on `/events`, without signing in.

**Registering.** Active Ambassador and Ambassador Plus members register on the event's page, and can cancel there until it
starts. Everyone else sees why they cannot, with a link to their membership when that is the reason. The API decides all of
this (`GET /api/v1/events/{eventId}/registration`); the website only shows the answer. No emails are sent.

**Who registered.** The admin list shows a count for each event, such as "18 of 25". It opens the names, by last name, with
each member's email and their membership today. The list stays after an event is cancelled, so the team can tell people.

**Check-in.** From the day of the event on (Connecticut time), the same page has a "Check in" button for each person and shows
how many are in, such as "12 of 18 checked in". It can be undone, and there is no end date, so attendance can be corrected
later. A member who is checked in can no longer cancel. The page is laid out to be used at the door on a phone.

**Event history.** A member's page in the Members screen lists the events they registered for and whether they came. "Not
checked in" means the event has started and nobody checked them in. A registration they cancelled is not kept.

**Times are Connecticut time**, on the form and in the list, whatever the computer's own time zone is. The API stores exact
moments (`app/utils/eventTime.js` converts between the two).

**Registration dates.** The form suggests opening registration at 9 AM, 6 weeks before the event. For plant experiences it
also suggests early registration for Ambassador Plus 3 days before that. A date that has already passed is
never suggested: registration then opens today, without early registration if no head start is left. Admins can change
both, or leave early registration empty. The numbers are in `app/utils/eventForm.js`.

**Changing and cancelling.** Admins can do both until the event starts. A cancelled event stays in the list, marked
"Cancelled". Cancelling cannot be undone, and nobody is emailed about it, so the team has to tell people.

**Deleting** removes an event completely, for one that was created by mistake. It works at any time and cannot be undone,
but not once members have registered: cancel the event instead.

## Contact

The home page's contact section (`/#contact`) shows the program team's address, `ambassador@newhaven.edu`, as a mailto
link. It is set once, in `CONTACT_EMAIL` in `ContactSection.jsx`.

## Wireframes

Draw.io files in `docs/wireframes/`. Open them at [app.diagrams.net](https://app.diagrams.net) or in the draw.io desktop app.

| File | What it shows |
|---|---|
| `website_flow.drawio` | A map of every page, and the paths for joining, a forgotten password, events (members and admins), dues and contacting members. One tab each |
| `low_fidelity.drawio` | The layout of every page in grey boxes, with the states of each form, and Home, one event and check-in on a phone |
| `high_fidelity.drawio` | Every page as it looks on the website, with its colors, fonts and texts, and Home, one event and check-in on a phone. Sample text stands in for the members-only toolkit |

When a page is added or a path changes, update these too.

## API documentation

The API's endpoints are documented in `docs/development/` of the `ElevationCenter` project (OpenAPI files and draw.io
flow diagrams).

## Still to do

- Newsletter: the home page form only checks the address. It is not saved or sent anywhere yet.
- A way for admins to take a listing off the Ambassador page.
- Priority-line form for Ambassador Plus.
- Delete accounts that were never confirmed after a while. They stay off, but keep their email address taken.
