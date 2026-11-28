from datetime import datetime, timedelta
from app.extensions import db
from app.models.reservation import Reservation
from app.models.book import Book
from app.models.book_copy import BookCopy
from app.models.student import Student
from app.models.notification import Notification
from app.models.library_setting import LibrarySetting
from app.utils.audit import log_activity


def place_book_reservation(book_id: int, student_user_id: int):
    """Students can reserve titles that currently have zero available copies."""
    book = db.session.get(Book, book_id)
    if not book:
        return None, "Book title not found."

    student = Student.query.filter_by(user_id=student_user_id).first()
    if not student:
        return None, "Student profile not found."

    # Check if student already has a pending or allocated reservation for this book
    existing = Reservation.query.filter(
        Reservation.book_id == book_id,
        Reservation.student_id == student.student_id,
        Reservation.status.in_(["pending", "allocated"])
    ).first()
    if existing:
        return None, "You already have an active reservation for this book."

    # Check if copies are available
    if book.available_copies_count > 0:
        return None, "Copies are currently available on shelves. You can borrow directly without reservation."

    try:
        # Determine next queue position
        highest_pos = (
            db.session.query(db.func.max(Reservation.queue_position))
            .filter_by(book_id=book_id, status="pending")
            .scalar()
            or 0
        )
        queue_pos = highest_pos + 1

        res = Reservation(
            book_id=book_id,
            student_id=student.student_id,
            reservation_date=datetime.utcnow(),
            status="pending",
            queue_position=queue_pos
        )
        db.session.add(res)

        notif = Notification(
            user_id=student.user_id,
            title="Book Reservation Confirmed",
            message=f"You are position #{queue_pos} in queue for '{book.title}'.",
            notification_type="reservation"
        )
        db.session.add(notif)
        db.session.commit()

        log_activity(
            user_id=student_user_id,
            action="BOOK_RESERVED",
            table_name="reservations",
            record_id=res.reservation_id,
            details={"book_id": book_id, "queue_pos": queue_pos}
        )

        return res.to_dict(), None
    except Exception as e:
        db.session.rollback()
        return None, str(e)


def cancel_reservation_by_student(reservation_id: int, student_user_id: int):
    """Cancels a student's reservation and re-indexes remaining queue."""
    student = Student.query.filter_by(user_id=student_user_id).first()
    res = db.session.get(Reservation, reservation_id)
    if not res:
        return None, "Reservation not found."

    if student and res.student_id != student.student_id:
        return None, "You can only cancel your own reservations."

    try:
        res.status = "cancelled"

        # Re-index pending queue positions
        remaining = Reservation.query.filter(
            Reservation.book_id == res.book_id,
            Reservation.status == "pending",
            Reservation.queue_position > res.queue_position
        ).all()
        for item in remaining:
            item.queue_position -= 1

        db.session.commit()
        return res.to_dict(), None
    except Exception as e:
        db.session.rollback()
        return None, str(e)


def get_book_reservations(book_id: int = None):
    """Staff overview of reservation queue."""
    query = Reservation.query
    if book_id:
        query = query.filter_by(book_id=book_id)
    items = query.order_by(Reservation.queue_position.asc()).all()
    return [r.to_dict() for r in items]

