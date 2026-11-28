from datetime import datetime, date
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from app.models.book import Book
from app.models.book_copy import BookCopy
from app.models.book_issue import BookIssue
from app.models.student import Student
from app.models.librarian import Librarian
from app.models.fine import Fine
from app.models.reservation import Reservation
from app.utils.decorators import get_current_authenticated_user

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/v1/dashboard")


@dashboard_bp.route("/stats", methods=["GET"])
@jwt_required()
def get_dashboard_statistics():
    """Returns real-time operational metrics customized for user role."""
    user = get_current_authenticated_user()
    if not user:
        return jsonify({"success": False, "message": "User not found."}), 404

    now = datetime.utcnow()
    today_start = datetime.combine(date.today(), datetime.min.time())

    if user.is_admin():
        total_books = Book.query.count()
        total_copies = BookCopy.query.count()
        available_copies = BookCopy.query.filter_by(status="available").count()
        issued_copies = BookCopy.query.filter_by(status="issued").count()
        total_students = Student.query.count()
        total_librarians = Librarian.query.count()
        active_issues = BookIssue.query.filter_by(status="active").count()
        overdue_issues = BookIssue.query.filter(
            BookIssue.status == "active",
            BookIssue.due_date < now
        ).count()

        total_fines_collected = sum(float(f.paid_amount) for f in Fine.query.all())
        total_fines_unpaid = sum(float(f.balance_amount) for f in Fine.query.filter(Fine.status.in_(["unpaid", "partially_paid"])).all())

        return jsonify({
            "success": True,
            "role": "admin",
            "data": {
                "total_books": total_books,
                "total_copies": total_copies,
                "available_copies": available_copies,
                "issued_copies": issued_copies,
                "total_students": total_students,
                "total_librarians": total_librarians,
                "active_issues": active_issues,
                "overdue_issues": overdue_issues,
                "total_fines_collected": round(total_fines_collected, 2),
                "total_fines_unpaid": round(total_fines_unpaid, 2),
            }
        }), 200

    elif user.is_librarian():
        today_issues = BookIssue.query.filter(BookIssue.issue_date >= today_start).count()
        today_returns = BookIssue.query.filter(BookIssue.return_date >= today_start).count()
        active_issues = BookIssue.query.filter_by(status="active").count()
        overdue_issues = BookIssue.query.filter(
            BookIssue.status == "active",
            BookIssue.due_date < now
        ).count()
        pending_reservations = Reservation.query.filter_by(status="pending").count()
        total_copies = BookCopy.query.count()
        available_copies = BookCopy.query.filter_by(status="available").count()

        return jsonify({
            "success": True,
            "role": "librarian",
            "data": {
                "today_issues": today_issues,
                "today_returns": today_returns,
                "active_issues": active_issues,
                "overdue_issues": overdue_issues,
                "pending_reservations": pending_reservations,
                "total_copies": total_copies,
                "available_copies": available_copies,
            }
        }), 200

    else:
        # Student Dashboard
        student = user.student_profile
        if not student:
            return jsonify({"success": False, "message": "Student profile not found."}), 404

        my_borrowed = BookIssue.query.filter_by(student_id=student.student_id, status="active").all()
        my_overdue = [i for i in my_borrowed if i.is_currently_overdue]
        my_reservations = Reservation.query.filter_by(student_id=student.student_id, status="pending").count()
        unpaid_fines = Fine.query.filter(
            Fine.student_id == student.student_id,
            Fine.status.in_(["unpaid", "partially_paid"])
        ).all()
        total_unpaid = sum(float(f.balance_amount) for f in unpaid_fines)

        return jsonify({
            "success": True,
            "role": "student",
            "data": {
                "active_loans_count": len(my_borrowed),
                "overdue_loans_count": len(my_overdue),
                "reservations_count": my_reservations,
                "unpaid_fines_total": round(total_unpaid, 2),
                "can_borrow": student.can_borrow(),
                "remaining_quota": max(0, student.max_borrow_limit - len(my_borrowed)),
            }
        }), 200

