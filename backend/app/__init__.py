import os
from flask import Flask, jsonify
from app.config import config_by_name
from app.extensions import db, migrate, jwt, cors


def create_app(config_name=None):
    """Application factory for Smart Library Management System."""
    if config_name is None:
        config_name = os.getenv("FLASK_ENV", "development")

    app = Flask(__name__)
    app.config.from_object(config_by_name.get(config_name, config_by_name["default"]))

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    cors.init_app(app, origins=app.config.get("CORS_ORIGINS", ["*"]), supports_credentials=True)

    # Register Blueprints
    from app.routes import (
        auth_bp,
        book_bp,
        circulation_bp,
        fine_bp,
        dashboard_bp,
        reservation_bp,
        student_bp,
        report_bp,
        notification_bp,
        settings_bp,
        audit_bp,
    )

    app.register_blueprint(auth_bp)
    app.register_blueprint(book_bp)
    app.register_blueprint(circulation_bp)
    app.register_blueprint(fine_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(reservation_bp)
    app.register_blueprint(student_bp)
    app.register_blueprint(report_bp)
    app.register_blueprint(notification_bp)
    app.register_blueprint(settings_bp)
    app.register_blueprint(audit_bp)

    # Health Check Endpoint
    @app.route("/api/v1/health", methods=["GET"])
    def health_check():
        db_status = "connected"
        try:
            db.session.execute(db.text("SELECT 1"))
        except Exception as e:
            db_status = f"disconnected: {str(e)}"

        return jsonify({
            "status": "healthy",
            "service": "Smart Library Management API",
            "version": "1.0.0",
            "database": db_status
        }), 200

    # Custom JWT Error Handlers
    @jwt.unauthorized_loader
    def unauthorized_callback(callback):
        return jsonify({
            "success": False,
            "message": "Authorization header or token is missing."
        }), 401

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({
            "success": False,
            "message": "Access token has expired. Please log in again."
        }), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(callback):
        return jsonify({
            "success": False,
            "message": "Invalid token signature or payload."
        }), 401

    return app

