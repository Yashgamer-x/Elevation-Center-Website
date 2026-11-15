import { index, route } from "@react-router/dev/routes";

export default [
  index("routes/index.jsx"),
  route("signin", "routes/signin.jsx"),
  route("dashboard", "routes/dashboard.jsx"),
  route("settings", "routes/settings.jsx"),
  route("admin/members", "routes/admin/members.jsx"),
  route("admin/members/:userId", "routes/admin/member.jsx"),
];
