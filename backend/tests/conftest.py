import pytest
from app import create_app
from app.extensions import db
from app.models import (
    User, Student, Librarian, Category, Author, Publisher,
    Book, BookCopy, LibrarySetting
)


@pytest.fixture
def app():
    """Create and configure a clean testing app instance with SQLite in-memory database."""
    application = create_app("testing")

    with application.app_context():
        db.create_all()

        # Seed essential settings
        db.session.add_all([
            LibrarySetting(setting_key="borrow_period_days", setting_value="14", description="Loan period"),
            LibrarySetting(setting_key="fine_per_day", setting_value="5.0", description="Daily fine"),
            LibrarySetting(setting_key="max_books_per_student", setting_value="3", description="Max limit"),
            LibrarySetting(setting_key="max_renewals", setting_value="1", description="Max renewals"),
        ])

        # Seed Admin
        admin = User(email="admin@test.com", role="admin", is_active=True)
        admin.set_password("Admin@123")
        db.session.add(admin)

        # Seed Librarian
        lib_user = User(email="librarian@test.com", role="librarian", is_active=True)
        lib_user.set_password("Librarian@123")
        db.session.add(lib_user)
        db.session.flush()

        librarian = Librarian(
            user_id=lib_user.user_id,
            employee_id="LIB-001",
            full_name="Test Librarian",
            phone="1234567890"
        )
        db.session.add(librarian)

        # Seed Student
        stu_user = User(email="student@test.com", role="student", is_active=True)
        stu_user.set_password("Student@123")
        db.session.add(stu_user)
        db.session.flush()

        student = Student(
            user_id=stu_user.user_id,
            register_number="STU001",
            student_name="Test Student",
            department="CSE",
            course="B.E.",
            year_of_study=3,
            phone="9876543210",
            max_borrow_limit=3
        )
        db.session.add(student)

        # Seed Category & Book
        category = Category(name="Computer Science", description="CS subjects")
        db.session.add(category)
        db.session.flush()

        book = Book(
            isbn="978-0000000001",
            title="Test Book One",
            category_id=category.category_id,
            edition="1st",
            publication_year=2024
        )
        db.session.add(book)
        db.session.flush()

        # Seed 2 copies
        copy1 = BookCopy(book_id=book.book_id, accession_number="ACC-TEST-001", status="available")
        copy2 = BookCopy(book_id=book.book_id, accession_number="ACC-TEST-002", status="available")
        db.session.add_all([copy1, copy2])

        db.session.commit()

        yield application

        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def admin_token(client):
    res = client.post("/api/v1/auth/login", json={"email": "admin@test.com", "password": "Admin@123"})
    return res.get_json()["data"]["access_token"]


@pytest.fixture
def librarian_token(client):
    res = client.post("/api/v1/auth/login", json={"email": "librarian@test.com", "password": "Librarian@123"})
    return res.get_json()["data"]["access_token"]


@pytest.fixture
def student_token(client):
    res = client.post("/api/v1/auth/login", json={"email": "student@test.com", "password": "Student@123"})
    return res.get_json()["data"]["access_token"]

