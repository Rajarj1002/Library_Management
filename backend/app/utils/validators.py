import re


def validate_email(email: str) -> bool:
    """Checks basic RFC 5322-compliant email pattern."""
    if not email:
        return False
    pattern = r"^[\w\.-]+@[\w\.-]+\.\w+$"
    return bool(re.match(pattern, email.strip()))


def validate_isbn(isbn: str) -> bool:
    """Validates ISBN-10 or ISBN-13 format."""
    if not isbn:
        return False
    clean = isbn.replace("-", "").replace(" ", "")
    return len(clean) in [10, 13] and (clean.isdigit() or (len(clean) == 10 and clean[-1].upper() == "X"))


def validate_password_strength(password: str) -> (bool, str):
    """Ensures min 6 chars password."""
    if not password or len(password) < 6:
        return False, "Password must be at least 6 characters long."
    return True, None

