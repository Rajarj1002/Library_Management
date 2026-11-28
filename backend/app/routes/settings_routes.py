from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models.library_setting import LibrarySetting
from app.utils.decorators import admin_required

settings_bp = Blueprint("settings", __name__, url_prefix="/api/v1/settings")


@settings_bp.route("", methods=["GET"])
def get_all_settings():
    settings = LibrarySetting.query.all()
    return jsonify({"success": True, "data": [s.to_dict() for s in settings]}), 200


@settings_bp.route("", methods=["PUT"])
@admin_required()
def update_settings():
    data = request.get_json() or {}
    for key, value in data.items():
        setting = LibrarySetting.query.filter_by(setting_key=key).first()
        if setting:
            setting.setting_value = str(value)
    db.session.commit()
    return jsonify({"success": True, "message": "Settings updated successfully."}), 200

