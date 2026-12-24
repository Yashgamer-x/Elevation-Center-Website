
import {
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
} from "react-router";
import RouteFocus from "./components/RouteFocus";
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
  return (
    <>
      <RouteFocus />
      <Outlet />
    </>
  );
}

// An address that does not exist, or a page that crashed.
export function ErrorBoundary({ error }) {
  const missing = isRouteErrorResponse(error) && error.status === 404;
  const heading = missing ? "Page not found" : "Something went wrong";

  return (
    <main className="mx-auto max-w-xl px-6 py-20">
      <title>{`${heading} | Connecticut Manufacturing Ambassadors`}</title>
      <h1 className="mb-2 text-3xl font-[Georgia] text-[#14213D]">{heading}</h1>
      <p className="mb-5 text-[#5A6072]">
        {missing ? "The address may be wrong, or the page may have moved." : "Please try again in a moment."}
      </p>
      <Link to="/" className="font-semibold text-[#2B3F66] underline">Go to the home page</Link>
    </main>
  );
}
