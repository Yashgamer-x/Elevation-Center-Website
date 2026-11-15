import { PASSWORD_PATTERN } from "./validateJoinStep";

// Checks the change-password form before anything is sent. Returns a message, or "" when it is fine.
// The server checks the same rules again, plus whether the current password is right.
export default function validatePasswordChange({ currentPassword, newPassword, confirmPassword }) {
    if (!currentPassword) return "Enter your current password.";
    if (!newPassword.trim()) return "Enter a new password.";
    if (newPassword.length < 8 || newPassword.length > 72) return "New password must be 8 to 72 characters.";
    if (!PASSWORD_PATTERN.test(newPassword)) {
        return "New password needs an uppercase letter, a lowercase letter, a number, and one of _ @ $ ! % * ? & - (no other characters).";
    }
    if (newPassword !== confirmPassword) return "The two new passwords do not match.";
    if (newPassword === currentPassword) return "New password must be different from the current password.";
    return "";
}
