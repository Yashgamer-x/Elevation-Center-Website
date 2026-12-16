# The Elevation Center: member website

The website for Connecticut Manufacturing Ambassadors: the public home page, joining, signing in, the member dashboard, settings, the
Ambassador Toolkit and the admin Members screen. Built with React Router (server-side rendering), Vite and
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
| `/` | Public home page. It has a section where people join (`/#join`, four steps: tier, details, options, confirm) and sign in (`/#signin`), followed by the contact form (`/#contact`) | Everyone |
| `/signin` | Redirects to `/#signin` | Everyone |
| `/dashboard` | Account, membership, profile and toolkit card; "Finish your membership" when a step is missing | Signed in |
| `/settings` | Account details, preferences, change password, delete account | Signed in |
| `/toolkit` | The Ambassador Toolkit | Approved students, paid Ambassadors, admins |
| `/admin/members` | Member list with filters and search; approve students, mark dues paid | Admins |
| `/admin/members/:userId` | One member: account, membership history, profile, actions | Admins |

Tiers: Ambassador $50, Ambassador Plus $75, Student free (needs a `.edu` email). Students are approved by an admin,
and Ambassadors' dues are marked paid by an admin. Either one makes the membership active, which opens the toolkit.

## How it works

- `app/api/`: the API address (`config.js`) and the fetch helper (`request.js`).
- `app/auth/`: sign in, sign up and the calls for membership, profile, toolkit and admin. The access and refresh
  tokens are kept in the browser's `localStorage`. When a call gets a 401, the site refreshes the access token
  once and retries.
- `app/components/landing/`: the home page, one component per section. `AccountSection.jsx` holds the join and sign-in
  forms. Its styles are in `landing.css`, all nested under `.landing` so they never reach the signed-in pages. It has
  its own palette and loads its fonts from Google Fonts.
- `ContactSection.jsx` (same folder): the contact form. The API emails each message to the team (`CONTACT_TO` in the
  API's settings) and stores nothing. "Message sent" means the mail server accepted the email.
- `app/components/Icon.jsx`: Google Material Icons drawn as inline SVG. The site uses these instead of emoji.
- The signed-in pages' colours come from the Ambassadors logo: navy `#14213D`, copper `#B87333` / `#A8541F`, light copper `#EBA672`,
  cream `#F7F3EC`.

## Contact form

Visitors write to the program team from `/#contact`, without an account. The API emails the message through Amazon SES.

- "Message sent" means the mail server accepted the email, so the form is also the quickest way to check that SES works.
- "Your message could not be sent" means it failed. The reason is in the API's log, and the typed text stays in the form.
- The API sends at most 30 messages an hour, for all visitors together.
- `app/utils/validateContact.js` has the same field limits as the API. Change them in both places.

The mail settings (`MAIL_...` and `CONTACT_TO`) belong in the API's `.env`, not here. They are explained in
`docs/development/contact_form.md` of the `ElevationCenter` project, and the steps are drawn in `contact_flows.drawio`
next to it.

## API documentation

The API's endpoints are documented in `docs/development/` of the `ElevationCenter` project (OpenAPI files and draw.io
flow diagrams).

## Still to do

- Newsletter: the home page form only checks the address. It is not saved or sent anywhere yet.
- Ambassador page listing members who agreed to be listed.
- Priority-line form for Ambassador Plus.
- Event pages and registration.
- Student school-email verification link (admin approval stands in for it).
- Forgot password.
