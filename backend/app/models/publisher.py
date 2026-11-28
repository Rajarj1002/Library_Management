from datetime import datetime
from app.extensions import db


class Publisher(db.Model):
    __tablename__ = "publishers"

    publisher_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(150), unique=True, nullable=False)
    address = db.Column(db.String(255))
    contact_email = db.Column(db.String(120))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    books = db.relationship("Book", back_populates="publisher", lazy="dynamic")

    def to_dict(self):
        return {
            "publisher_id": self.publisher_id,
            "name": self.name,
            "address": self.address,
            "contact_email": self.contact_email,
            "books_count": self.books.count() if hasattr(self, "books") else 0,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<Publisher {self.name}>"

