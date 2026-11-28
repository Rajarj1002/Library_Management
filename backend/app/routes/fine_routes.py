from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.services.fine_service import record_fine_payment, waive_fine_balance
from app.models.fine import Fine
from app.utils.decorators import staff_required, admin_required, student_required, get_current_authenticated_user

fine_bp = Blueprint("fines", __name__, url_prefix="/api/v1/fines")


@fine_bp.route("", methods=["GET"])
@staff_required()
def list_fines():
    """Staff view: List unpaid and overdue fines across students."""
    status_filter = request.args.get("status")
    query = Fine.query
    if status_filter:
        query = query.filter_by(status=status_filter)
    fines = query.order_by(Fine.created_at.desc()).limit(50).all()
    return jsonify({"success": True, "data": [f.to_dict() for f in fines]}), 200


@fine_bp.route("/my-fines", methods=["GET"])
@student_required()
def get_my_fines():
    """Student view: List student's own fine history and outstanding balances."""
    user = get_current_authenticated_user()
    if not user or not user.student_profile:
        return jsonify({"success": False, "message": "Student profile not found."}), 404

    fines = Fine.query.filter_by(student_id=user.student_profile.student_id).order_by(Fine.created_at.desc()).all()
    total_due = sum(float(f.balance_amount) for f in fines if f.status in ["unpaid", "partially_paid"])

    return jsonify({
        "success": True,
        "data": {
            "fines": [f.to_dict() for f in fines],
            "total_outstanding_balance": round(total_due, 2)
        }
    }), 200


@fine_bp.route("/<int:fine_id>/pay", methods=["POST"])
@jwt_required()
def pay_fine(fine_id: int):
    """Record cash or online fine payment."""
    data = request.get_json() or {}
    amount = data.get("amount")
    method = data.get("payment_method", "cash")
    actor_id = int(get_jwt_identity())

    result, error = record_fine_payment(fine_id, amount, payment_method=method, recorded_by_user_id=actor_id)
    if error:
        return jsonify({"success": False, "message": error}), 400

    return jsonify({
        "success": True,
        "message": "Payment recorded successfully.",
        "data": result
    }), 200


@fine_bp.route("/<int:fine_id>/waive", methods=["POST"])
@admin_required()
def waive_fine(fine_id: int):
    """Admin-only: Waive an outstanding overdue fine."""
    data = request.get_json() or {}
    reason = data.get("reason", "Administrative waiver")
    actor_id = int(get_jwt_identity())

    result, error = waive_fine_balance(fine_id, actor_user_id=actor_id, reason=reason)
    if error:
        return jsonify({"success": False, "message": error}), 400

    return jsonify({
        "success": True,
        "message": "Fine waived successfully.",
        "data": result
    }), 200

