from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.services.auth_service import authenticate_user, register_student, create_librarian_account
from app.utils.decorators import admin_required, get_current_authenticated_user

auth_bp = Blueprint("auth", __name__, url_prefix="/api/v1/auth")


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"success": False, "message": "Email and password are required."}), 400

    result, error = authenticate_user(email, password)
    if error:
        return jsonify({"success": False, "message": error}), 401

    return jsonify({
        "success": True,
        "message": "Login successful.",
        "data": result
    }), 200


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    result, error = register_student(data)
    if error:
        return jsonify({"success": False, "message": error}), 400

    return jsonify({
        "success": True,
        "message": "Student registration completed successfully. You can now log in.",
        "data": result
    }), 201


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_current_user_profile():
    user = get_current_authenticated_user()
    if not user:
        return jsonify({"success": False, "message": "User not found."}), 404

    return jsonify({
        "success": True,
        "data": user.to_dict(include_profile=True)
    }), 200


@auth_bp.route("/librarians", methods=["POST"])
@admin_required()
def add_librarian():
    """Admin-only endpoint to create a Librarian."""
    data = request.get_json() or {}
    admin_user_id = int(get_jwt_identity())
    result, error = create_librarian_account(data, created_by_admin_id=admin_user_id)
    if error:
        return jsonify({"success": False, "message": error}), 400

    return jsonify({
        "success": True,
        "message": "Librarian account created successfully.",
        "data": result
    }), 201

