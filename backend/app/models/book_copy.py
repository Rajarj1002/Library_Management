from datetime import datetime
from app.extensions import db


class BookCopy(db.Model):
    __tablename__ = "book_copies"

    copy_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    book_id = db.Column(db.Integer, db.ForeignKey("books.book_id", ondelete="CASCADE"), nullable=False, index=True)
    accession_number = db.Column(db.String(60), unique=True, nullable=False, index=True)
    qr_code_path = db.Column(db.String(255))
    status = db.Column(
        db.Enum("available", "issued", "reserved", "maintenance", "lost", name="copy_status"),
        default="available",
        nullable=False,
        index=True
    )
    condition_notes = db.Column(db.String(255), default="Good")
    added_date = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    book = db.relationship("Book", back_populates="copies")
    issues = db.relationship("BookIssue", back_populates="copy", lazy="dynamic")

    @property
    def is_available(self) -> bool:
        return self.status == "available"

    def to_dict(self):
        return {
            "copy_id": self.copy_id,
            "book_id": self.book_id,
            "book_title": self.book.title if self.book else None,
            "accession_number": self.accession_number,
            "qr_code_path": self.qr_code_path,
            "status": self.status,
            "condition_notes": self.condition_notes,
            "is_available": self.is_available,
            "added_date": self.added_date.isoformat() if self.added_date else None,
        }

    def __repr__(self):
        return f"<BookCopy {self.accession_number} ({self.status})>"

