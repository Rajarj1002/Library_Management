from datetime import datetime
from app.extensions import db


class Payment(db.Model):
    __tablename__ = "payments"

    payment_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    fine_id = db.Column(db.Integer, db.ForeignKey("fines.fine_id"), nullable=False, index=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.student_id"), nullable=False, index=True)
    amount = db.Column(db.Numeric(10, 2), nullable=False)
    payment_date = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    payment_method = db.Column(
        db.Enum("cash", "online", name="payment_method"),
        default="cash",
        nullable=False
    )
    receipt_number = db.Column(db.String(60), unique=True, nullable=False, index=True)
    recorded_by = db.Column(db.Integer, db.ForeignKey("users.user_id", ondelete="SET NULL"), nullable=True)

    # Relationships
    fine = db.relationship("Fine", back_populates="payments")
    student = db.relationship("Student", back_populates="payments")
    recorded_by_user = db.relationship("User")

    def to_dict(self):
        return {
            "payment_id": self.payment_id,
            "fine_id": self.fine_id,
            "student_id": self.student_id,
            "student_name": self.student.student_name if self.student else None,
            "register_number": self.student.register_number if self.student else None,
            "amount": float(self.amount),
            "payment_date": self.payment_date.isoformat() if self.payment_date else None,
            "payment_method": self.payment_method,
            "receipt_number": self.receipt_number,
            "recorded_by": self.recorded_by,
            "recorded_by_email": self.recorded_by_user.email if self.recorded_by_user else None,
        }

    def __repr__(self):
        return f"<Payment #{self.payment_id} - Receipt {self.receipt_number} ({self.amount})>"

