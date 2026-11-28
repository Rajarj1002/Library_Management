from datetime import datetime
from app.extensions import db


class Author(db.Model):
    __tablename__ = "authors"

    author_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(150), nullable=False, index=True)
    biography = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Many-to-many relationship with books
    books = db.relationship("Book", secondary="book_authors", back_populates="authors", lazy="dynamic")

    def to_dict(self):
        return {
            "author_id": self.author_id,
            "name": self.name,
            "biography": self.biography,
            "books_count": self.books.count() if hasattr(self, "books") else 0,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<Author {self.name}>"

