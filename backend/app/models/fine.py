from datetime import datetime
from app.extensions import db


class Fine(db.Model):
    __tablename__ = "fines"

    fine_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    issue_id = db.Column(db.Integer, db.ForeignKey("book_issues.issue_id"), unique=True, nullable=False)
    student_id = db.Column(db.Integer, db.ForeignKey("students.student_id"), nullable=False, index=True)
    overdue_days = db.Column(db.Integer, nullable=False, default=0)
    amount = db.Column(db.Numeric(10, 2), nullable=False, default=0.00)
    paid_amount = db.Column(db.Numeric(10, 2), nullable=False, default=0.00)
    balance_amount = db.Column(db.Numeric(10, 2), nullable=False, default=0.00)
    status = db.Column(
        db.Enum("unpaid", "partially_paid", "paid", "waived", name="fine_status"),
        default="unpaid",
        nullable=False,
        index=True
    )
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    issue = db.relationship("BookIssue", back_populates="fine")
    student = db.relationship("Student", back_populates="fines")
    payments = db.relationship("Payment", back_populates="fine", cascade="all, delete-orphan", lazy="dynamic")

    def apply_payment(self, paid_increment: float):
        self.paid_amount = float(self.paid_amount) + paid_increment
        self.balance_amount = max(0.0, float(self.amount) - float(self.paid_amount))
        if self.balance_amount == 0.0:
            self.status = "paid"
        else:
            self.status = "partially_paid"

    def waive(self):
        self.balance_amount = 0.00
        self.status = "waived"

    def to_dict(self):
        return {
            "fine_id": self.fine_id,
            "issue_id": self.issue_id,
            "student_id": self.student_id,
            "student_name": self.student.student_name if self.student else None,
            "register_number": self.student.register_number if self.student else None,
            "book_title": self.issue.copy.book.title if self.issue and self.issue.copy and self.issue.copy.book else None,
            "overdue_days": self.overdue_days,
            "amount": float(self.amount),
            "paid_amount": float(self.paid_amount),
            "balance_amount": float(self.balance_amount),
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self):
        return f"<Fine #{self.fine_id} - Issue {self.issue_id} (Bal: {self.balance_amount})>"

