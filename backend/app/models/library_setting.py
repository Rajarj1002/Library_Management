from app.extensions import db


class LibrarySetting(db.Model):
    __tablename__ = "library_settings"

    setting_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    setting_key = db.Column(db.String(60), unique=True, nullable=False)
    setting_value = db.Column(db.String(255), nullable=False)
    description = db.Column(db.String(255))

    @classmethod
    def get_value(cls, key: str, default: str = None) -> str:
        setting = cls.query.filter_by(setting_key=key).first()
        return setting.setting_value if setting else default

    @classmethod
    def get_int(cls, key: str, default: int = 0) -> int:
        val = cls.get_value(key)
        try:
            return int(val) if val is not None else default
        except (ValueError, TypeError):
            return default

    @classmethod
    def get_float(cls, key: str, default: float = 0.0) -> float:
        val = cls.get_value(key)
        try:
            return float(val) if val is not None else default
        except (ValueError, TypeError):
            return default

    def to_dict(self):
        return {
            "setting_id": self.setting_id,
            "setting_key": self.setting_key,
            "setting_value": self.setting_value,
            "description": self.description,
        }

    def __repr__(self):
        return f"<LibrarySetting {self.setting_key}={self.setting_value}>"

