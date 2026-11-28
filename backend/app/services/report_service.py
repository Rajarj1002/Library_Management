from datetime import datetime
from sqlalchemy import func
from app.extensions import db
from app.models.book import Book
from app.models.book_issue import BookIssue
from app.models.category import Category
from app.models.student import Student
from app.models.fine import Fine
from app.models.book_copy import BookCopy


def get_circulation_summary_report():
    """Aggregates high-level circulation statistics."""
    total_issues = BookIssue.query.count()
    active_issues = BookIssue.query.filter_by(status="active").count()
    returned_issues = BookIssue.query.filter_by(status="returned").count()
    overdue_issues = BookIssue.query.filter(
        BookIssue.status == "active",
        BookIssue.due_date < datetime.utcnow()
    ).count()

    return {
        "total_transactions": total_issues,
        "active_loans": active_issues,
        "returned_loans": returned_issues,
        "overdue_loans": overdue_issues,
    }


def get_popular_books_report(limit: int = 10):
    """Returns most frequently borrowed book titles."""
    results = (
        db.session.query(
            Book.book_id,
            Book.title,
            Book.isbn,
            Category.name.label("category_name"),
            func.count(BookIssue.issue_id).label("borrow_count")
        )
        .join(BookCopy, Book.book_id == BookCopy.book_id)
        .join(BookIssue, BookCopy.copy_id == BookIssue.copy_id)
        .outerjoin(Category, Book.category_id == Category.category_id)
        .group_by(Book.book_id, Book.title, Book.isbn, Category.name)
        .order_by(func.count(BookIssue.issue_id).desc())
        .limit(limit)
        .all()
    )

    return [
        {
            "book_id": r.book_id,
            "title": r.title,
            "isbn": r.isbn,
            "category": r.category_name or "General",
            "borrow_count": r.borrow_count,
        }
        for r in results
    ]


def get_category_distribution_report():
    """Returns book count by category for charting."""
    results = (
        db.session.query(
            Category.name,
            func.count(Book.book_id).label("book_count")
        )
        .join(Book, Category.category_id == Book.category_id)
        .group_by(Category.name)
        .all()
    )
    return [{"category": r[0], "count": r[1]} for r in results]


def get_overdue_list_report():
    """Detailed overdue roster for librarian action."""
    overdue_loans = (
        BookIssue.query.filter(
            BookIssue.status == "active",
            BookIssue.due_date < datetime.utcnow()
        )
        .order_by(BookIssue.due_date.asc())
        .all()
    )
    return [o.to_dict() for o in overdue_loans]

