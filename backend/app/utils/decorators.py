from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from app.extensions import db
from app.models.user import User


def get_current_authenticated_user() -> User:
    """Helper to retrieve the current authenticated User instance."""
    user_id = get_jwt_identity()
    if not user_id:
        return None
    try:
        return db.session.get(User, int(user_id))
    except (ValueError, TypeError):
        return None


def role_required(*allowed_roles):
    """
    Decorator to restrict endpoint access to specific roles.
    Validates JWT token and checks the User's role from the database.
    """
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            user = get_current_authenticated_user()
            if not user or not user.is_active:
                return jsonify({
                    "success": False,
                    "message": "User account is disabled or does not exist."
                }), 403

            if user.role not in allowed_roles:
                return jsonify({
                    "success": False,
                    "message": f"Access denied. Requires one of: {', '.join(allowed_roles)}"
                }), 403

            return fn(*args, **kwargs)
        return wrapper
    return decorator


def admin_required():
    return role_required("admin")


def staff_required():
    return role_required("admin", "librarian")


def librarian_required():
    return role_required("admin", "librarian")


def student_required():
    return role_required("student")

