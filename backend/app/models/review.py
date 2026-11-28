from datetime import datetime
from app.extensions import db


class Review(db.Model):
    __tablename__ = "reviews"

    review_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    book_id = db.Column(db.Integer, db.ForeignKey("books.book_id", ondelete="CASCADE"), nullable=False, index=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.student_id", ondelete="CASCADE"), nullable=False)
    rating = db.Column(db.Integer, nullable=False)
    comment = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    __table_args__ = (
        db.UniqueConstraint("book_id", "student_id", name="uq_book_student_review"),
        db.CheckConstraint("rating >= 1 AND rating <= 5", name="chk_review_rating_range"),
    )

    # Relationships
    book = db.relationship("Book", back_populates="reviews")
    student = db.relationship("Student", back_populates="reviews")

    def to_dict(self):
        return {
            "review_id": self.review_id,
            "book_id": self.book_id,
            "book_title": self.book.title if self.book else None,
            "student_id": self.student_id,
            "student_name": self.student.student_name if self.student else None,
            "rating": self.rating,
            "comment": self.comment,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<Review #{self.review_id} - Book {self.book_id} by Student {self.student_id} ({self.rating}* )>"

