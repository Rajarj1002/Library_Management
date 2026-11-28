from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.services.circulation_service import issue_book_to_student, return_book_from_student, renew_book_issue
from app.models.book_issue import BookIssue
from app.models.student import Student
from app.models.user import User
from app.utils.decorators import staff_required, student_required, get_current_authenticated_user

circulation_bp = Blueprint("circulation", __name__, url_prefix="/api/v1/circulation")


@circulation_bp.route("/issue", methods=["POST"])
@staff_required()
def issue_book():
    """Librarian / Admin: Issue book copy to student by accession code and register number."""
    data = request.get_json() or {}
    accession_number = data.get("accession_number")
    register_number = data.get("register_number")
    notes = data.get("notes")

    if not accession_number or not register_number:
        return jsonify({"success": False, "message": "Accession number and Student Register number are required."}), 400

    librarian_user_id = int(get_jwt_identity())
    result, error = issue_book_to_student(accession_number, register_number, librarian_user_id, notes)
    if error:
        return jsonify({"success": False, "message": error}), 400

    return jsonify({"success": True, "message": "Book issued successfully.", "data": result}), 201


@circulation_bp.route("/return", methods=["POST"])
@staff_required()
def return_book():
    """Librarian / Admin: Return book copy by accession number."""
    data = request.get_json() or {}
    accession_number = data.get("accession_number")
    notes = data.get("notes")

    if not accession_number:
        return jsonify({"success": False, "message": "Accession number is required."}), 400

    actor_user_id = int(get_jwt_identity())
    result, error = return_book_from_student(accession_number, notes, actor_user_id)
    if error:
        return jsonify({"success": False, "message": error}), 400

    return jsonify({"success": True, "message": "Book returned successfully.", "data": result}), 200


@circulation_bp.route("/renew/<int:issue_id>", methods=["POST"])
@jwt_required()
def renew_book(issue_id: int):
    """Student or Staff: Renew an eligible active book loan."""
    user = get_current_authenticated_user()
    result, error = renew_book_issue(issue_id, student_user_id=user.user_id if user else None)
    if error:
        return jsonify({"success": False, "message": error}), 400

    return jsonify({"success": True, "message": "Book loan renewed successfully.", "data": result}), 200


@circulation_bp.route("/my-loans", methods=["GET"])
@student_required()
def get_my_loans():
    """Student portal: View current loans and borrowing history."""
    user = get_current_authenticated_user()
    if not user or not user.student_profile:
        return jsonify({"success": False, "message": "Student profile not found."}), 404

    student_id = user.student_profile.student_id
    active_issues = BookIssue.query.filter_by(student_id=student_id, status="active").order_by(BookIssue.due_date.asc()).all()
    past_issues = BookIssue.query.filter_by(student_id=student_id, status="returned").order_by(BookIssue.return_date.desc()).limit(20).all()

    return jsonify({
        "success": True,
        "data": {
            "active_loans": [i.to_dict() for i in active_issues],
            "borrowing_history": [i.to_dict() for i in past_issues],
            "total_active": len(active_issues)
        }
    }), 200


@circulation_bp.route("/active", methods=["GET"])
@staff_required()
def get_all_active_loans():
    """Staff view: List all active and overdue loans across the institution."""
    issues = BookIssue.query.filter_by(status="active").order_by(BookIssue.due_date.asc()).all()
    return jsonify({
        "success": True,
        "data": [i.to_dict() for i in issues]
    }), 200

