from datetime import datetime
from app.extensions import db


class Reservation(db.Model):
    __tablename__ = "reservations"

    reservation_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    book_id = db.Column(db.Integer, db.ForeignKey("books.book_id", ondelete="CASCADE"), nullable=False, index=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.student_id", ondelete="CASCADE"), nullable=False, index=True)
    reservation_date = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    status = db.Column(
        db.Enum("pending", "allocated", "cancelled", "expired", "fulfilled", name="reservation_status"),
        default="pending",
        nullable=False,
        index=True
    )
    queue_position = db.Column(db.Integer, nullable=False, default=1)
    allocated_copy_id = db.Column(db.Integer, db.ForeignKey("book_copies.copy_id", ondelete="SET NULL"), nullable=True)
    hold_expires_at = db.Column(db.DateTime, nullable=True)

    # Relationships
    book = db.relationship("Book", back_populates="reservations")
    student = db.relationship("Student", back_populates="reservations")
    allocated_copy = db.relationship("BookCopy")

    def to_dict(self):
        return {
            "reservation_id": self.reservation_id,
            "book_id": self.book_id,
            "book_title": self.book.title if self.book else None,
            "student_id": self.student_id,
            "student_name": self.student.student_name if self.student else None,
            "register_number": self.student.register_number if self.student else None,
            "reservation_date": self.reservation_date.isoformat() if self.reservation_date else None,
            "status": self.status,
            "queue_position": self.queue_position,
            "allocated_copy_id": self.allocated_copy_id,
            "allocated_accession": self.allocated_copy.accession_number if self.allocated_copy else None,
            "hold_expires_at": self.hold_expires_at.isoformat() if self.hold_expires_at else None,
        }

    def __repr__(self):
        return f"<Reservation #{self.reservation_id} Book {self.book_id} -> Student {self.student_id} ({self.status})>"

