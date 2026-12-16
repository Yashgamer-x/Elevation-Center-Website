import { redirect } from "react-router";

// Signing in and joining happen on the home page. This keeps old /signin links working.
export function loader() {
    return redirect("/#signin");
}

export default function SignIn() {
    return null;
}
