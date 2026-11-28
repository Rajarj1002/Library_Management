from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models.student import Student
from app.models.user import User
from app.models.book_issue import BookIssue
from app.utils.decorators import staff_required, admin_required

student_bp = Blueprint("students", __name__, url_prefix="/api/v1/students")


@student_bp.route("", methods=["GET"])
@staff_required()
def list_students():
    search = request.args.get("search", "").strip()
    query = Student.query
    if search:
        pattern = f"%{search}%"
        query = query.filter(
            db.or_(
                Student.student_name.ilike(pattern),
                Student.register_number.ilike(pattern),
                Student.department.ilike(pattern)
            )
        )
    students = query.order_by(Student.register_number.asc()).all()
    return jsonify({"success": True, "data": [s.to_dict() for s in students]}), 200


@student_bp.route("/<int:student_id>", methods=["GET"])
@staff_required()
def get_student_details(student_id: int):
    student = db.session.get(Student, student_id)
    if not student:
        return jsonify({"success": False, "message": "Student not found."}), 404

    data = student.to_dict()
    # Include history
    issues = (
        BookIssue.query.filter_by(student_id=student.student_id)
        .order_by(BookIssue.issue_date.desc())
        .limit(10)
        .all()
    )
    data["recent_issues"] = [i.to_dict() for i in issues]
    return jsonify({"success": True, "data": data}), 200


@student_bp.route("/<int:student_id>/status", methods=["PATCH"])
@admin_required()
def toggle_student_status(student_id: int):
    student = db.session.get(Student, student_id)
    if not student:
        return jsonify({"success": False, "message": "Student not found."}), 404

    student.user.is_active = not student.user.is_active
    db.session.commit()
    return jsonify({
        "success": True,
        "message": f"Student account {'activated' if student.user.is_active else 'deactivated'}."
    }), 200

