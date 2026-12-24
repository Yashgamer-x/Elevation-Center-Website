import { index, route } from "@react-router/dev/routes";

export default [
  index("routes/index.jsx"),
  route("signin", "routes/signin.jsx"),
  route("ambassadors", "routes/ambassadors.jsx"),
  route("events", "routes/events.jsx"),
  route("events/:eventId", "routes/event.jsx"),
  route("reset-password", "routes/reset-password.jsx"),
  route("verify-account", "routes/verify-account.jsx"),
  route("accessibility", "routes/accessibility.jsx"),
  route("dashboard", "routes/dashboard.jsx"),
  route("settings", "routes/settings.jsx"),
  route("toolkit", "routes/toolkit.jsx"),
  route("admin/members", "routes/admin/members.jsx"),
  route("admin/members/:userId", "routes/admin/member.jsx"),
  route("admin/contacts", "routes/admin/contacts.jsx"),
  route("admin/events", "routes/admin/events.jsx"),
  route("admin/events/new", "routes/admin/new-event.jsx"),
  route("admin/events/:eventId", "routes/admin/event.jsx"),
  route("admin/events/:eventId/registrations", "routes/admin/registrations.jsx"),
];
