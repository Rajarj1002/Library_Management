import os
from app import create_app
from app.extensions import db
from app.models import (
    User, Student, Librarian, Category, Author, Publisher,
    Book, BookCopy, BookIssue, Reservation, Fine, Payment,
    Notification, AuditLog, LibrarySetting, Review
)

app = create_app(os.getenv("FLASK_ENV", "development"))


@app.shell_context_processor
def make_shell_context():
    """Provides automatic imports when using `flask shell`."""
    return {
        "db": db,
        "User": User,
        "Student": Student,
        "Librarian": Librarian,
        "Category": Category,
        "Author": Author,
        "Publisher": Publisher,
        "Book": Book,
        "BookCopy": BookCopy,
        "BookIssue": BookIssue,
        "Reservation": Reservation,
        "Fine": Fine,
        "Payment": Payment,
        "Notification": Notification,
        "AuditLog": AuditLog,
        "LibrarySetting": LibrarySetting,
        "Review": Review,
    }


if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    debug = os.getenv("FLASK_ENV", "development") == "development"
    print(f"🚀 Starting Smart Library API Server on http://localhost:{port}")
    app.run(host="0.0.0.0", port=port, debug=debug)

