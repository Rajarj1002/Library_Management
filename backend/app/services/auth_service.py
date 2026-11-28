from datetime import datetime
from flask_jwt_extended import create_access_token
from app.extensions import db
from app.models.user import User
from app.models.student import Student
from app.models.librarian import Librarian
from app.utils.audit import log_activity


def authenticate_user(email: str, password: str):
    """Verifies credentials and issues a JWT access token with role claims."""
    user = User.query.filter_by(email=email.strip().lower()).first()
    if not user:
        return None, "Invalid email or password."

    if not user.is_active:
        return None, "Account is disabled. Please contact the library administrator."

    if not user.check_password(password):
        return None, "Invalid email or password."

    # Create token with user_id identity and additional claims
    additional_claims = {
        "role": user.role,
        "email": user.email,
        "name": (
            user.student_profile.student_name if user.role == "student" and user.student_profile
            else user.librarian_profile.full_name if user.role == "librarian" and user.librarian_profile
            else "Administrator"
        )
    }
    access_token = create_access_token(
        identity=str(user.user_id),
        additional_claims=additional_claims
    )

    log_activity(
        user_id=user.user_id,
        action="USER_LOGIN",
        table_name="users",
        record_id=user.user_id,
        details={"email": user.email, "role": user.role}
    )

    return {
        "access_token": access_token,
        "user": user.to_dict(include_profile=True)
    }, None


def register_student(data: dict):
    """Self-registration for students."""
    email = data.get("email", "").strip().lower()
    password = data.get("password")
    register_number = data.get("register_number", "").strip().upper()
    student_name = data.get("student_name", "").strip()
    department = data.get("department", "").strip()
    course = data.get("course", "").strip()
    year_of_study = data.get("year_of_study")
    phone = data.get("phone", "").strip()
    address = data.get("address", "").strip()

    if not all([email, password, register_number, student_name, department, course, year_of_study]):
        return None, "Missing required registration fields."

    if User.query.filter_by(email=email).first():
        return None, f"An account with email {email} already exists."

    if Student.query.filter_by(register_number=register_number).first():
        return None, f"Registration number {register_number} is already enrolled."

    try:
        user = User(email=email, role="student", is_active=True)
        user.set_password(password)
        db.session.add(user)
        db.session.flush()

        student = Student(
            user_id=user.user_id,
            register_number=register_number,
            student_name=student_name,
            department=department,
            course=course,
            year_of_study=int(year_of_study),
            phone=phone,
            address=address,
            max_borrow_limit=3
        )
        db.session.add(student)
        db.session.commit()

        log_activity(
            user_id=user.user_id,
            action="STUDENT_REGISTERED",
            table_name="students",
            record_id=student.student_id,
            details={"reg_no": register_number, "email": email}
        )

        return student.to_dict(), None
    except Exception as e:
        db.session.rollback()
        return None, str(e)


def create_librarian_account(data: dict, created_by_admin_id: int):
    """Admin-only: provision a new Librarian account."""
    email = data.get("email", "").strip().lower()
    password = data.get("password")
    employee_id = data.get("employee_id", "").strip().upper()
    full_name = data.get("full_name", "").strip()
    phone = data.get("phone", "").strip()

    if not all([email, password, employee_id, full_name]):
        return None, "Email, password, employee ID, and full name are required."

    if User.query.filter_by(email=email).first():
        return None, f"An account with email {email} already exists."

    if Librarian.query.filter_by(employee_id=employee_id).first():
        return None, f"Employee ID {employee_id} already exists."

    try:
        user = User(email=email, role="librarian", is_active=True)
        user.set_password(password)
        db.session.add(user)
        db.session.flush()

        librarian = Librarian(
            user_id=user.user_id,
            employee_id=employee_id,
            full_name=full_name,
            phone=phone
        )
        db.session.add(librarian)
        db.session.commit()

        log_activity(
            user_id=created_by_admin_id,
            action="LIBRARIAN_CREATED",
            table_name="librarians",
            record_id=librarian.librarian_id,
            details={"employee_id": employee_id, "email": email}
        )

        return librarian.to_dict(), None
    except Exception as e:
        db.session.rollback()
        return None, str(e)

