from flask import Blueprint, jsonify
from app.models.audit_log import AuditLog
from app.utils.decorators import admin_required

audit_bp = Blueprint("audit", __name__, url_prefix="/api/v1/audit-logs")


@audit_bp.route("", methods=["GET"])
@admin_required()
def get_audit_logs():
    logs = AuditLog.query.order_by(AuditLog.created_at.desc()).limit(100).all()
    return jsonify({"success": True, "data": [l.to_dict() for l in logs]}), 200

