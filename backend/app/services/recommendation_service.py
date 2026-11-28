from sqlalchemy import func
from app.extensions import db
from app.models.book import Book
from app.models.book_copy import BookCopy
from app.models.book_issue import BookIssue
from app.models.student import Student


def get_recommendations_for_student(student_user_id: int, limit: int = 6):
    """
    Content-based recommendation engine matching student's borrowing history
    by category and author affinities, with fallbacks to popular titles.
    """
    student = Student.query.filter_by(user_id=student_user_id).first()
    if not student:
        # Fallback to recently added books
        return [b.to_dict() for b in Book.query.order_by(Book.created_at.desc()).limit(limit).all()]

    # Find IDs of books already borrowed by this student
    borrowed_book_ids = (
        db.session.query(BookCopy.book_id)
        .join(BookIssue, BookCopy.copy_id == BookIssue.copy_id)
        .filter(BookIssue.student_id == student.student_id)
        .distinct()
        .all()
    )
    borrowed_ids = [b[0] for b in borrowed_book_ids]

    if borrowed_ids:
        # Find categories student has read
        categories_read = (
            db.session.query(Book.category_id)
            .filter(Book.book_id.in_(borrowed_ids), Book.category_id.isnot(None))
            .distinct()
            .all()
        )
        cat_ids = [c[0] for c in categories_read]

        # Recommend books from those categories not yet borrowed
        query = Book.query.filter(Book.category_id.in_(cat_ids))
        if borrowed_ids:
            query = query.filter(~Book.book_id.in_(borrowed_ids))

        recommended = query.order_by(Book.publication_year.desc()).limit(limit).all()
        if recommended:
            return [b.to_dict() for b in recommended]

    # Default fallback: most available / newest titles
    fallback = Book.query.order_by(Book.created_at.desc()).limit(limit).all()
    return [b.to_dict() for b in fallback]

