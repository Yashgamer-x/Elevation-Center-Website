
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import "./app.css";

// React Router keeps the scroll position of every full page load under the key "default", so an earlier visit in
// the same tab would win over the section a link such as /#signin points to. These loads get a key per address.
const scrollKey = (location) =>
  location.key === "default" ? location.pathname + location.hash : location.key;

export function Layout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration getKey={scrollKey} />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}
