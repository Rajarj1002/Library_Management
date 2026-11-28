from app.routes.auth_routes import auth_bp
from app.routes.book_routes import book_bp
from app.routes.circulation_routes import circulation_bp
from app.routes.fine_routes import fine_bp
from app.routes.dashboard_routes import dashboard_bp
from app.routes.reservation_routes import reservation_bp
from app.routes.student_routes import student_bp
from app.routes.report_routes import report_bp
from app.routes.notification_routes import notification_bp
from app.routes.settings_routes import settings_bp
from app.routes.audit_routes import audit_bp

__all__ = [
    "auth_bp",
    "book_bp",
    "circulation_bp",
    "fine_bp",
    "dashboard_bp",
    "reservation_bp",
    "student_bp",
    "report_bp",
    "notification_bp",
    "settings_bp",
    "audit_bp",
]

