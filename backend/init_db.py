"""
Database initialization and seeding helper script.
Can initialize tables using SQLAlchemy db.create_all() or execute SQL scripts directly.
"""
import os
import sys
from app import create_app
from app.extensions import db
from app.models import (
    User, Student, Librarian, Category, Author, Publisher,
    Book, BookCopy, BookIssue, Reservation, Fine, Payment,
    Notification, AuditLog, LibrarySetting, Review
)

def ensure_database_exists():
    """Ensure the target database exists in MySQL before creating tables."""
    use_sqlite = os.getenv("USE_SQLITE", "").strip().lower() in ("true", "1", "yes")
    if use_sqlite:
        return

    db_user = os.getenv("DB_USER", "root")
    db_password = os.getenv("DB_PASSWORD", "root")
    db_host = os.getenv("DB_HOST", "localhost")
    db_port = int(os.getenv("DB_PORT", "3306"))
    db_name = os.getenv("DB_NAME", "smart_library_db")

    try:
        import pymysql
        conn = pymysql.connect(
            host=db_host,
            user=db_user,
            password=db_password,
            port=db_port,
            connect_timeout=3
        )
        with conn.cursor() as cursor:
            cursor.execute(
                f"CREATE DATABASE IF NOT EXISTS `{db_name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
            )
        conn.commit()
        conn.close()
        print(f" Database '{db_name}' verified/created on MySQL server.")
    except Exception as e:
        print(f" Notice: MySQL pre-check ({e}). Proceeding...")


# Ensure database exists before app initialization
ensure_database_exists()

app = create_app(os.getenv("FLASK_ENV", "development"))


DEFAULT_CATEGORIES = [
    ("Computer Science", "Core CS, Data Structures, Algorithms and Programming"),
    ("Artificial Intelligence & ML", "Machine Learning, Deep Learning, NLP, and AI Systems"),
    ("Data Science & Big Data", "Data Analytics, Business Intelligence, Spark, and Visualization"),
    ("Cyber Security & Cryptography", "Information Security, Ethical Hacking, Network Defense, and Cryptography"),
    ("Cloud Computing & DevOps", "AWS, Azure, Docker, Kubernetes, CI/CD, and Distributed Systems"),
    ("Web & Mobile Development", "Full-Stack Development, React, Node, Android, iOS, and API Design"),
    ("Database Systems", "Relational Databases, SQL, NoSQL, NewSQL, and High-Performance Storage"),
    ("Computer Networks & IoT", "Networking Protocols, Internet of Things, Embedded Systems, and Wireless"),
    ("Software Engineering", "Design Patterns, Clean Architecture, Agile, and System Design"),
    ("Electronics & Hardware", "Circuit Theory, Digital Electronics, VLSI, Microprocessors, and Embedded Systems"),
    ("Mechanical Engineering", "Thermodynamics, Fluid Mechanics, Robotics, CAD/CAM, and Manufacturing"),
    ("Civil Engineering", "Structural Analysis, Construction Management, Surveying, and Materials"),
    ("Mathematics & Statistics", "Linear Algebra, Calculus, Discrete Mathematics, Probability, and Statistics"),
    ("Physics & Applied Sciences", "Quantum Mechanics, Optics, Classical Mechanics, and Materials Science"),
    ("Business & Management", "Project Management, Financial Accounting, Operations, and Marketing"),
    ("Competitive Exams & Career", "GATE, GRE, Aptitude, Soft Skills, and Career Development"),
]


def seed_standard_categories():
    """Ensure standard categories exist in database without duplicating."""
    added_count = 0
    for name, desc in DEFAULT_CATEGORIES:
        existing = Category.query.filter(Category.name.ilike(name)).first()
        if not existing:
            db.session.add(Category(name=name, description=desc))
            added_count += 1
    if added_count > 0:
        db.session.commit()
        print(f" Added {added_count} standard academic categories to catalogue.")


def init_database():
    with app.app_context():
        print("Creating all tables from SQLAlchemy models...")
        try:
            db.create_all()
            print(" Tables successfully created or verified in database!")

            # Seed standard categories
            seed_standard_categories()

            # Check if admin user exists, if not seed default users
            if not User.query.filter_by(email="admin@library.com").first():
                print("Seeding initial administrator and demo data...")

                # 1. Admin
                admin = User(email="admin@library.com", role="admin", is_active=True)
                admin.set_password("Admin@123")
                db.session.add(admin)

                # 2. Librarian
                lib_user = User(email="librarian@library.com", role="librarian", is_active=True)
                lib_user.set_password("Librarian@123")
                db.session.add(lib_user)
                db.session.flush()

                librarian = Librarian(
                    user_id=lib_user.user_id,
                    employee_id="LIB-2026-001",
                    full_name="Ms. Sarah Jenkins",
                    phone="+91 9876543210"
                )
                db.session.add(librarian)

                # 3. Student 1
                stu_user1 = User(email="student1@college.edu", role="student", is_active=True)
                stu_user1.set_password("Student@123")
                db.session.add(stu_user1)
                db.session.flush()

                student1 = Student(
                    user_id=stu_user1.user_id,
                    register_number="STU2026001",
                    student_name="Rajaraman K.",
                    department="Computer Science & Engineering",
                    course="B.E. CSE",
                    year_of_study=3,
                    phone="+91 9123456780",
                    max_borrow_limit=3
                )
                db.session.add(student1)

                # 4. Settings
                settings = [
                    ("borrow_period_days", "14", "Default loan period in days"),
                    ("fine_per_day", "5.00", "Fine per overdue day in INR"),
                    ("max_books_per_student", "3", "Max books per student"),
                    ("max_renewals", "1", "Max loan renewals permitted"),
                    ("reservation_hold_hours", "48", "Reservation hold duration in hours")
                ]
                for key, val, desc in settings:
                    db.session.add(LibrarySetting(setting_key=key, setting_value=val, description=desc))

                # 5. Categories
                c1 = Category(name="Computer Science", description="Core CS, Programming & Algorithms")
                c2 = Category(name="Networks & Security", description="Computer Networks and Cybersecurity")
                db.session.add_all([c1, c2])
                db.session.flush()

                # 6. Author & Publisher
                a1 = Author(name="Mark Lutz", biography="Python specialist and author.")
                a2 = Author(name="Robert C. Martin", biography="Author of Clean Code.")
                p1 = Publisher(name="O'Reilly Media", address="Sebastopol, CA", contact_email="info@oreilly.com")
                p2 = Publisher(name="Pearson Education", address="Hoboken, NJ", contact_email="support@pearson.com")
                db.session.add_all([a1, a2, p1, p2])
                db.session.flush()

                # 7. Books & Copies
                b1 = Book(
                    isbn="978-1449355730",
                    title="Learning Python",
                    subtitle="Powerful Object-Oriented Programming",
                    category_id=c1.category_id,
                    publisher_id=p1.publisher_id,
                    edition="5th Edition",
                    publication_year=2013,
                    shelf_location="Rack CS-01 / Shelf A"
                )
                b1.authors.append(a1)
                db.session.add(b1)
                db.session.flush()

                # 2 copies for b1
                copy1 = BookCopy(book_id=b1.book_id, accession_number="ACC-PY-001", status="available")
                copy2 = BookCopy(book_id=b1.book_id, accession_number="ACC-PY-002", status="available")

                b2 = Book(
                    isbn="978-0132350884",
                    title="Clean Code",
                    subtitle="A Handbook of Agile Software Craftsmanship",
                    category_id=c1.category_id,
                    publisher_id=p2.publisher_id,
                    edition="1st Edition",
                    publication_year=2008,
                    shelf_location="Rack CS-01 / Shelf B"
                )
                b2.authors.append(a2)
                db.session.add(b2)
                db.session.flush()

                copy3 = BookCopy(book_id=b2.book_id, accession_number="ACC-CC-001", status="available")
                copy4 = BookCopy(book_id=b2.book_id, accession_number="ACC-CC-002", status="available")

                db.session.add_all([copy1, copy2, copy3, copy4])
                db.session.commit()
                print(" Seed data successfully inserted!")
            else:
                print(" Admin user already exists. Database already seeded.")

        except Exception as e:
            db.session.rollback()
            print(f"❌ Database initialization failed: {e}")
            sys.exit(1)


if __name__ == "__main__":
    init_database()

