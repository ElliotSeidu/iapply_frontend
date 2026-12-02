/**
 * Calculates real-time password strength
 */
export function getPasswordStrength(password) {
    const hasMinLength = password.length >= 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[^A-Za-z0-9]/.test(password);
    let points = 0;
    if (password.length >= 8) points += 20;
    if (password.length >= 12) points += 10;
    if (hasUppercase) points += 20;
    if (hasLowercase) points += 15;
    if (hasNumber) points += 15;
    if (hasSpecialChar) points += 20;
    let label = "Very Weak";
    let color = "var(--error)"; // error token

    if (points >= 80) {
        label = "Very Strong";
        color = "var(--success)"; // success token
    } else if (points >= 60) {
        label = "Strong";
        color = "var(--secondary)"; // secondary (teal) token
    } else if (points >= 40) {
        label = "Medium";
        color = "var(--tertiary)"; // tertiary (amber) token
    } else if (points >= 20) {
        label = "Weak";
        color = "var(--tertiary)"; // tertiary (amber) token
    }
    return {
        score: points,
        label,
        color,
        hasMinLength,
        hasUppercase,
        hasLowercase,
        hasNumber,
        hasSpecialChar,
    };
}
