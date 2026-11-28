from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.services.notification_service import (
    get_user_notifications,
    mark_notification_as_read,
    mark_all_user_notifications_read
)

notification_bp = Blueprint("notifications", __name__, url_prefix="/api/v1/notifications")


@notification_bp.route("", methods=["GET"])
@jwt_required()
def list_notifications():
    user_id = int(get_jwt_identity())
    data = get_user_notifications(user_id)
    return jsonify({"success": True, "data": data}), 200


@notification_bp.route("/<int:notif_id>/read", methods=["PATCH"])
@jwt_required()
def read_single(notif_id: int):
    user_id = int(get_jwt_identity())
    success, err = mark_notification_as_read(notif_id, user_id)
    if err:
        return jsonify({"success": False, "message": err}), 404
    return jsonify({"success": True, "message": "Marked as read."}), 200


@notification_bp.route("/read-all", methods=["POST"])
@jwt_required()
def read_all():
    user_id = int(get_jwt_identity())
    mark_all_user_notifications_read(user_id)
    return jsonify({"success": True, "message": "All notifications marked as read."}), 200

