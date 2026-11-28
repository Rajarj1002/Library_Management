from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.services.reservation_service import (
    place_book_reservation,
    cancel_reservation_by_student,
    get_book_reservations
)
from app.models.reservation import Reservation
from app.models.student import Student
from app.utils.decorators import student_required, staff_required, get_current_authenticated_user

reservation_bp = Blueprint("reservations", __name__, url_prefix="/api/v1/reservations")


@reservation_bp.route("", methods=["POST"])
@student_required()
def make_reservation():
    data = request.get_json() or {}
    book_id = data.get("book_id")
    if not book_id:
        return jsonify({"success": False, "message": "Book ID is required."}), 400

    user_id = int(get_jwt_identity())
    result, error = place_book_reservation(int(book_id), user_id)
    if error:
        return jsonify({"success": False, "message": error}), 400

    return jsonify({"success": True, "message": "Reservation confirmed.", "data": result}), 201


@reservation_bp.route("", methods=["GET"])
@staff_required()
def list_reservations():
    book_id = request.args.get("book_id", type=int)
    results = get_book_reservations(book_id)
    return jsonify({"success": True, "data": results}), 200


@reservation_bp.route("/my-reservations", methods=["GET"])
@student_required()
def get_my_reservations():
    user = get_current_authenticated_user()
    if not user or not user.student_profile:
        return jsonify({"success": False, "message": "Student profile not found."}), 404

    items = (
        Reservation.query.filter_by(student_id=user.student_profile.student_id)
        .order_by(Reservation.reservation_date.desc())
        .all()
    )
    return jsonify({"success": True, "data": [r.to_dict() for r in items]}), 200


@reservation_bp.route("/<int:reservation_id>", methods=["DELETE"])
@jwt_required()
def cancel_reservation(reservation_id: int):
    user_id = int(get_jwt_identity())
    result, error = cancel_reservation_by_student(reservation_id, user_id)
    if error:
        return jsonify({"success": False, "message": error}), 400

    return jsonify({"success": True, "message": "Reservation cancelled.", "data": result}), 200

