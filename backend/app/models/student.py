from datetime import datetime
from app.extensions import db


class Student(db.Model):
    __tablename__ = "students"

    student_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.user_id", ondelete="CASCADE"), unique=True, nullable=False)
    register_number = db.Column(db.String(50), unique=True, nullable=False, index=True)
    student_name = db.Column(db.String(150), nullable=False)
    department = db.Column(db.String(100), nullable=False, index=True)
    course = db.Column(db.String(100), nullable=False)
    year_of_study = db.Column(db.Integer, nullable=False)
    phone = db.Column(db.String(20))
    address = db.Column(db.Text)
    max_borrow_limit = db.Column(db.Integer, default=3)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    user = db.relationship("User", back_populates="student_profile")
    issues = db.relationship("BookIssue", back_populates="student", lazy="dynamic")
    reservations = db.relationship("Reservation", back_populates="student", lazy="dynamic")
    fines = db.relationship("Fine", back_populates="student", lazy="dynamic")
    payments = db.relationship("Payment", back_populates="student", lazy="dynamic")
    reviews = db.relationship("Review", back_populates="student", lazy="dynamic")

    @property
    def active_borrow_count(self) -> int:
        return self.issues.filter_by(status="active").count()

    def can_borrow(self) -> bool:
        return self.active_borrow_count < self.max_borrow_limit

    def to_dict(self):
        return {
            "student_id": self.student_id,
            "user_id": self.user_id,
            "email": self.user.email if self.user else None,
            "register_number": self.register_number,
            "student_name": self.student_name,
            "department": self.department,
            "course": self.course,
            "year_of_study": self.year_of_study,
            "phone": self.phone,
            "address": self.address,
            "max_borrow_limit": self.max_borrow_limit,
            "active_borrow_count": self.active_borrow_count,
            "can_borrow": self.can_borrow(),
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<Student {self.register_number} - {self.student_name}>"

