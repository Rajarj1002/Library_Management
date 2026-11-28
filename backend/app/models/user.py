from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from app.extensions import db


class User(db.Model):
    __tablename__ = "users"

    user_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    email = db.Column(db.String(150), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.Enum("admin", "librarian", "student", name="user_roles"), nullable=False, index=True)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # One-to-one relationships with role-specific profiles
    student_profile = db.relationship("Student", back_populates="user", uselist=False, cascade="all, delete-orphan")
    librarian_profile = db.relationship("Librarian", back_populates="user", uselist=False, cascade="all, delete-orphan")

    # One-to-many relationships
    notifications = db.relationship("Notification", back_populates="user", cascade="all, delete-orphan", lazy="dynamic")
    audit_logs = db.relationship("AuditLog", back_populates="user", lazy="dynamic")

    def set_password(self, password: str):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)

    def is_admin(self) -> bool:
        return self.role == "admin"

    def is_librarian(self) -> bool:
        return self.role == "librarian"

    def is_student(self) -> bool:
        return self.role == "student"

    def to_dict(self, include_profile: bool = True):
        data = {
            "user_id": self.user_id,
            "email": self.email,
            "role": self.role,
            "is_active": self.is_active,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
        if include_profile:
            if self.role == "student" and self.student_profile:
                data["student_profile"] = self.student_profile.to_dict()
            elif self.role == "librarian" and self.librarian_profile:
                data["librarian_profile"] = self.librarian_profile.to_dict()
        return data

    def __repr__(self):
        return f"<User {self.email} ({self.role})>"

