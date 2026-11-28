import os
from datetime import timedelta
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

BASE_DIR = os.path.abspath(os.path.dirname(os.path.dirname(__file__)))


class Config:
    """Base application configuration."""
    SECRET_KEY = os.getenv("SECRET_KEY", "smart-library-default-secret-key-change-me")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "smart-library-jwt-secret-key-change-me")
    
    # JWT Token Expiration
    jwt_minutes = int(os.getenv("JWT_ACCESS_TOKEN_EXPIRES_MINUTES", "1440"))
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(minutes=jwt_minutes)

    # Database Configuration
    DB_USER = os.getenv("DB_USER", "root")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "root")
    DB_HOST = os.getenv("DB_HOST", "localhost")
    DB_PORT = os.getenv("DB_PORT", "3306")
    DB_NAME = os.getenv("DB_NAME", "smart_library_db")

    USE_SQLITE_ENV = os.getenv("USE_SQLITE", "").strip().lower()
    _sqlite_uri = f"sqlite:///{os.path.join(BASE_DIR, 'smart_library.db')}"
    _mysql_uri = os.getenv(
        "DATABASE_URL",
        f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}?charset=utf8mb4"
    )

    if USE_SQLITE_ENV in ("true", "1", "yes"):
        SQLALCHEMY_DATABASE_URI = _sqlite_uri
    elif USE_SQLITE_ENV in ("false", "0", "no"):
        SQLALCHEMY_DATABASE_URI = _mysql_uri
    else:
        # Default Auto-detection: test MySQL connectivity; fallback to SQLite if offline
        try:
            import pymysql
            _conn = pymysql.connect(
                host=DB_HOST,
                user=DB_USER,
                password=DB_PASSWORD,
                port=int(DB_PORT),
                connect_timeout=1
            )
            _conn.close()
            SQLALCHEMY_DATABASE_URI = _mysql_uri
        except Exception:
            SQLALCHEMY_DATABASE_URI = _sqlite_uri
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ECHO = False

    # Uploads
    UPLOAD_FOLDER = os.path.join(BASE_DIR, os.getenv("UPLOAD_FOLDER", "uploads"))
    BOOK_COVERS_FOLDER = os.path.join(UPLOAD_FOLDER, "book_covers")
    QR_CODES_FOLDER = os.path.join(UPLOAD_FOLDER, "qr_codes")
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB max upload size

    # CORS
    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")


class DevelopmentConfig(Config):
    """Development configuration."""
    DEBUG = True
    SQLALCHEMY_ECHO = False


class TestingConfig(Config):
    """Testing configuration with SQLite in-memory database."""
    TESTING = True
    DEBUG = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"


class ProductionConfig(Config):
    """Production configuration."""
    DEBUG = False


config_by_name = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
    "default": DevelopmentConfig
}

