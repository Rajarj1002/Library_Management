from flask import Blueprint, jsonify
from app.services.report_service import (
    get_circulation_summary_report,
    get_popular_books_report,
    get_category_distribution_report,
    get_overdue_list_report
)
from app.utils.decorators import staff_required

report_bp = Blueprint("reports", __name__, url_prefix="/api/v1/reports")


@report_bp.route("/summary", methods=["GET"])
@staff_required()
def report_summary():
    return jsonify({"success": True, "data": get_circulation_summary_report()}), 200


@report_bp.route("/popular-books", methods=["GET"])
@staff_required()
def report_popular_books():
    return jsonify({"success": True, "data": get_popular_books_report()}), 200


@report_bp.route("/category-distribution", methods=["GET"])
@staff_required()
def report_categories():
    return jsonify({"success": True, "data": get_category_distribution_report()}), 200


@report_bp.route("/overdue", methods=["GET"])
@staff_required()
def report_overdue():
    return jsonify({"success": True, "data": get_overdue_list_report()}), 200

