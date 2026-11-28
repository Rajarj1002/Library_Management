from datetime import datetime
from app.extensions import db


class Librarian(db.Model):
    __tablename__ = "librarians"

    librarian_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.user_id", ondelete="CASCADE"), unique=True, nullable=False)
    employee_id = db.Column(db.String(50), unique=True, nullable=False, index=True)
    full_name = db.Column(db.String(150), nullable=False)
    phone = db.Column(db.String(20))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    user = db.relationship("User", back_populates="librarian_profile")
    processed_issues = db.relationship("BookIssue", back_populates="issued_by_librarian", lazy="dynamic")

    def to_dict(self):
        return {
            "librarian_id": self.librarian_id,
            "user_id": self.user_id,
            "email": self.user.email if self.user else None,
            "employee_id": self.employee_id,
            "full_name": self.full_name,
            "phone": self.phone,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<Librarian {self.employee_id} - {self.full_name}>"

