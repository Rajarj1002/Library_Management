from flask import request
from app.extensions import db
from app.models.audit_log import AuditLog


def log_activity(user_id=None, action="UNKNOWN_ACTION", table_name=None, record_id=None, details=None):
    """Utility to record administrative or circulation audit trail records."""
    try:
        ip_addr = request.remote_addr if request else "127.0.0.1"
        log_entry = AuditLog(
            user_id=user_id,
            action=action,
            table_name=table_name,
            record_id=record_id,
            details=details,
            ip_address=ip_addr
        )
        db.session.add(log_entry)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        # Logging failures should not crash user-facing actions
        print(f"[AUDIT LOG ERROR] Failed to record audit log: {e}")

