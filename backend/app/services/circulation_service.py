from datetime import datetime, timedelta
from app.extensions import db
from app.models.book_copy import BookCopy
from app.models.book_issue import BookIssue
from app.models.student import Student
from app.models.librarian import Librarian
from app.models.fine import Fine
from app.models.reservation import Reservation
from app.models.notification import Notification
from app.models.library_setting import LibrarySetting
from app.utils.audit import log_activity


def issue_book_to_student(accession_number: str, register_number: str, librarian_user_id: int, notes: str = None):
    """
    Circulation: Issue physical copy to student.
    Enforces borrowing limit, active account verification, copy availability, and due date calculation.
    Supports either physical Accession Number (e.g. ACC-PY-001) or book ISBN (e.g. 978-1449355730).
    """
    query_code = accession_number.strip()
    copy = BookCopy.query.filter_by(accession_number=query_code).first()
    if not copy:
        # Check if query matches a Book ISBN
        from app.models.book import Book
        clean_isbn = query_code.replace("-", "").strip()
        book = Book.query.filter(
            (Book.isbn == query_code) | 
            (Book.isbn == clean_isbn) |
            (db.func.replace(Book.isbn, "-", "") == clean_isbn)
        ).first()

        if book:
            available_copy = BookCopy.query.filter_by(book_id=book.book_id, status="available").first()
            if available_copy:
                copy = available_copy
            else:
                return None, f"All physical copies of '{book.title}' (ISBN: {book.isbn}) are currently borrowed or unavailable."
        else:
            return None, (
                f"Book copy with Accession Number or ISBN '{accession_number}' not found. "
                "Tip: You can use either the copy Accession Code (e.g. ACC-PY-001) or the book ISBN."
            )

    if copy.status != "available":
        return None, f"Book copy '{copy.accession_number}' is not available (Current status: {copy.status})."

    student = Student.query.filter_by(register_number=register_number.strip().upper()).first()
    if not student:
        return None, f"Student with Register Number '{register_number}' not found."

    if not student.user.is_active:
        return None, "Student account is suspended or disabled."

    # Check student borrowing limit
    max_limit = LibrarySetting.get_int("max_books_per_student", default=student.max_borrow_limit or 3)
    if student.active_borrow_count >= max_limit:
        return None, f"Student has reached maximum allowed borrowing limit ({max_limit} books)."

    # Find librarian profile
    librarian = Librarian.query.filter_by(user_id=librarian_user_id).first()
    librarian_id = librarian.librarian_id if librarian else None

    # Calculate loan period
    borrow_days = LibrarySetting.get_int("borrow_period_days", default=14)
    now = datetime.utcnow()
    due_date = now + timedelta(days=borrow_days)

    try:
        # Atomic database updates
        issue = BookIssue(
            copy_id=copy.copy_id,
            student_id=student.student_id,
            librarian_id=librarian_id,
            issue_date=now,
            due_date=due_date,
            status="active",
            notes=notes
        )
        db.session.add(issue)

        # Update copy status
        copy.status = "issued"

        # Create student in-app notification
        book_title = copy.book.title if copy.book else "your book"
        notif = Notification(
            user_id=student.user_id,
            title="Book Issued Successfully",
            message=f"You borrowed '{book_title}' (Copy: {copy.accession_number}). Due date is {due_date.strftime('%d-%b-%Y')}.",
            notification_type="issue"
        )
        db.session.add(notif)

        db.session.commit()

        log_activity(
            user_id=librarian_user_id,
            action="BOOK_ISSUED",
            table_name="book_issues",
            record_id=issue.issue_id,
            details={"accession": copy.accession_number, "student_reg": student.register_number}
        )

        return issue.to_dict(), None
    except Exception as e:
        db.session.rollback()
        return None, str(e)


def return_book_from_student(accession_number: str, notes: str = None, actor_user_id: int = None):
    """
    Circulation: Return physical book copy.
    Calculates overdue fines, checks reservation queue, and transitions copy status.
    Supports either physical Accession Number (e.g. ACC-PY-001) or book ISBN (e.g. 978-1449355730).
    """
    query_code = accession_number.strip()
    copy = BookCopy.query.filter_by(accession_number=query_code).first()
    if not copy:
        from app.models.book import Book
        clean_isbn = query_code.replace("-", "").strip()
        book = Book.query.filter(
            (Book.isbn == query_code) | 
            (Book.isbn == clean_isbn) |
            (db.func.replace(Book.isbn, "-", "") == clean_isbn)
        ).first()

        if book:
            active_issue = BookIssue.query.join(BookCopy).filter(
                BookCopy.book_id == book.book_id,
                BookIssue.status == "active"
            ).first()
            if active_issue:
                copy = active_issue.copy
            else:
                return None, f"No active issue records found for book '{book.title}' (ISBN: {book.isbn})."
        else:
            return None, f"Book copy with Accession Number or ISBN '{accession_number}' not found."

    # Locate the active issue record
    issue = BookIssue.query.filter_by(copy_id=copy.copy_id, status="active").first()
    if not issue:
        return None, f"No active issue transaction found for copy '{copy.accession_number}'."

    now = datetime.utcnow()
    issue.return_date = now
    issue.status = "returned"
    if notes:
        issue.notes = (issue.notes or "") + f" | Return note: {notes}"

    fine_record = None

    try:
        # Check overdue status
        if now > issue.due_date:
            delta = now - issue.due_date
            overdue_days = max(1, delta.days + (1 if delta.seconds > 3600 else 0))
            fine_rate = LibrarySetting.get_float("fine_per_day", default=5.0)
            total_fine = round(overdue_days * fine_rate, 2)

            fine_record = Fine(
                issue_id=issue.issue_id,
                student_id=issue.student_id,
                overdue_days=overdue_days,
                amount=total_fine,
                paid_amount=0.00,
                balance_amount=total_fine,
                status="unpaid"
            )
            db.session.add(fine_record)

            # Fine notification
            fine_notif = Notification(
                user_id=issue.student.user_id,
                title="Overdue Fine Generated",
                message=f"Fine of ₹{total_fine} generated for overdue return of '{copy.book.title}' ({overdue_days} days).",
                notification_type="fine"
            )
            db.session.add(fine_notif)

        # Check waitlist / reservation queue for this book
        pending_reservation = Reservation.query.filter_by(
            book_id=copy.book_id,
            status="pending"
        ).order_by(Reservation.queue_position.asc()).first()

        if pending_reservation:
            hold_hours = LibrarySetting.get_int("reservation_hold_hours", default=48)
            copy.status = "reserved"
            pending_reservation.status = "allocated"
            pending_reservation.allocated_copy_id = copy.copy_id
            pending_reservation.hold_expires_at = now + timedelta(hours=hold_hours)

            # Alert reserved student
            res_notif = Notification(
                user_id=pending_reservation.student.user_id,
                title="Reserved Book Ready For Pickup!",
                message=f"'{copy.book.title}' is now ready for pickup at the circulation desk. Hold expires in {hold_hours} hours.",
                notification_type="reservation"
            )
            db.session.add(res_notif)
        else:
            copy.status = "available"

        # General return notification
        ret_notif = Notification(
            user_id=issue.student.user_id,
            title="Book Returned Successfully",
            message=f"You successfully returned '{copy.book.title}'. Thank you!",
            notification_type="return"
        )
        db.session.add(ret_notif)

        db.session.commit()

        log_activity(
            user_id=actor_user_id,
            action="BOOK_RETURNED",
            table_name="book_issues",
            record_id=issue.issue_id,
            details={"accession": copy.accession_number, "fine": fine_record.amount if fine_record else 0}
        )

        result = issue.to_dict()
        if fine_record:
            result["fine"] = fine_record.to_dict()
        return result, None

    except Exception as e:
        db.session.rollback()
        return None, str(e)


def renew_book_issue(issue_id: int, student_user_id: int = None):
    """
    Circulation: Renew an active book loan.
    Validates renewal eligibility, overdue state, and existing waitlist reservations.
    """
    issue = db.session.get(BookIssue, issue_id)
    if not issue:
        return None, "Issue transaction not found."

    if issue.status != "active":
        return None, "Only active book issues can be renewed."

    # Cannot renew if overdue
    if datetime.utcnow() > issue.due_date:
        return None, "Cannot renew an overdue book. Please return it and settle pending fines."

    # Check renewal limit
    max_renewals = LibrarySetting.get_int("max_renewals", default=1)
    if issue.renew_count >= max_renewals:
        return None, f"Maximum renewal limit of {max_renewals} has been reached for this loan."

    # Cannot renew if someone has reserved the book
    has_reservations = Reservation.query.filter_by(
        book_id=issue.copy.book_id,
        status="pending"
    ).count() > 0

    if has_reservations:
        return None, "Cannot renew because another student has reserved this title."

    try:
        borrow_days = LibrarySetting.get_int("borrow_period_days", default=14)
        issue.due_date = issue.due_date + timedelta(days=borrow_days)
        issue.renew_count += 1
        db.session.commit()

        return issue.to_dict(), None
    except Exception as e:
        db.session.rollback()
        return None, str(e)

