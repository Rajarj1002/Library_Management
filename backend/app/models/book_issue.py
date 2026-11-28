from datetime import datetime
from app.extensions import db


class BookIssue(db.Model):
    __tablename__ = "book_issues"

    issue_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    copy_id = db.Column(db.Integer, db.ForeignKey("book_copies.copy_id"), nullable=False, index=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.student_id"), nullable=False, index=True)
    librarian_id = db.Column(db.Integer, db.ForeignKey("librarians.librarian_id", ondelete="SET NULL"), nullable=True)
    issue_date = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    due_date = db.Column(db.DateTime, nullable=False, index=True)
    return_date = db.Column(db.DateTime, nullable=True)
    renew_count = db.Column(db.Integer, default=0)
    status = db.Column(
        db.Enum("active", "returned", "overdue", name="issue_status"),
        default="active",
        nullable=False,
        index=True
    )
    notes = db.Column(db.Text)

    # Relationships
    copy = db.relationship("BookCopy", back_populates="issues")
    student = db.relationship("Student", back_populates="issues")
    issued_by_librarian = db.relationship("Librarian", back_populates="processed_issues")
    fine = db.relationship("Fine", back_populates="issue", uselist=False, cascade="all, delete-orphan")

    @property
    def is_currently_overdue(self) -> bool:
        if self.status == "returned":
            return False
        return datetime.utcnow() > self.due_date

    def calculate_overdue_days(self) -> int:
        end_time = self.return_date if self.return_date else datetime.utcnow()
        if end_time > self.due_date:
            delta = end_time - self.due_date
            return max(0, delta.days + (1 if delta.seconds > 0 else 0))
        return 0

    def to_dict(self):
        return {
            "issue_id": self.issue_id,
            "copy_id": self.copy_id,
            "accession_number": self.copy.accession_number if self.copy else None,
            "book_id": self.copy.book_id if self.copy else None,
            "book_title": self.copy.book.title if self.copy and self.copy.book else None,
            "student_id": self.student_id,
            "student_name": self.student.student_name if self.student else None,
            "register_number": self.student.register_number if self.student else None,
            "librarian_id": self.librarian_id,
            "librarian_name": self.issued_by_librarian.full_name if self.issued_by_librarian else None,
            "issue_date": self.issue_date.isoformat() if self.issue_date else None,
            "due_date": self.due_date.isoformat() if self.due_date else None,
            "return_date": self.return_date.isoformat() if self.return_date else None,
            "renew_count": self.renew_count,
            "status": self.status,
            "is_overdue": self.is_currently_overdue,
            "overdue_days": self.calculate_overdue_days(),
            "notes": self.notes,
        }

    def __repr__(self):
        return f"<BookIssue #{self.issue_id} - Copy {self.copy_id} -> Student {self.student_id}>"

