from datetime import datetime
from app.extensions import db

# Many-to-many association table between Books and Authors
book_authors = db.Table(
    "book_authors",
    db.Column("book_id", db.Integer, db.ForeignKey("books.book_id", ondelete="CASCADE"), primary_key=True),
    db.Column("author_id", db.Integer, db.ForeignKey("authors.author_id", ondelete="CASCADE"), primary_key=True)
)


class Book(db.Model):
    __tablename__ = "books"

    book_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    isbn = db.Column(db.String(20), unique=True, nullable=False, index=True)
    title = db.Column(db.String(255), nullable=False, index=True)
    subtitle = db.Column(db.String(255))
    category_id = db.Column(db.Integer, db.ForeignKey("categories.category_id", ondelete="SET NULL"), index=True)
    publisher_id = db.Column(db.Integer, db.ForeignKey("publishers.publisher_id", ondelete="SET NULL"))
    edition = db.Column(db.String(50))
    publication_year = db.Column(db.Integer)
    language = db.Column(db.String(50), default="English")
    description = db.Column(db.Text)
    cover_image = db.Column(db.String(255))
    shelf_location = db.Column(db.String(50))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    category = db.relationship("Category", back_populates="books")
    publisher = db.relationship("Publisher", back_populates="books")
    authors = db.relationship("Author", secondary=book_authors, back_populates="books")
    copies = db.relationship("BookCopy", back_populates="book", cascade="all, delete-orphan", lazy="dynamic")
    reservations = db.relationship("Reservation", back_populates="book", cascade="all, delete-orphan", lazy="dynamic")
    reviews = db.relationship("Review", back_populates="book", cascade="all, delete-orphan", lazy="dynamic")

    @property
    def total_copies_count(self) -> int:
        return self.copies.count()

    @property
    def available_copies_count(self) -> int:
        return self.copies.filter_by(status="available").count()

    @property
    def issued_copies_count(self) -> int:
        return self.copies.filter_by(status="issued").count()

    @property
    def average_rating(self) -> float:
        revs = self.reviews.all()
        if not revs:
            return 0.0
        return round(sum(r.rating for r in revs) / len(revs), 1)

    def to_dict(self, include_copies: bool = False):
        data = {
            "book_id": self.book_id,
            "isbn": self.isbn,
            "title": self.title,
            "subtitle": self.subtitle,
            "category_id": self.category_id,
            "category_name": self.category.name if self.category else None,
            "publisher_id": self.publisher_id,
            "publisher_name": self.publisher.name if self.publisher else None,
            "authors": [{"author_id": a.author_id, "name": a.name} for a in self.authors],
            "edition": self.edition,
            "publication_year": self.publication_year,
            "language": self.language,
            "description": self.description,
            "cover_image": self.cover_image,
            "shelf_location": self.shelf_location,
            "total_copies": self.total_copies_count,
            "available_copies": self.available_copies_count,
            "issued_copies": self.issued_copies_count,
            "average_rating": self.average_rating,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
        if include_copies:
            data["copies"] = [c.to_dict() for c in self.copies.all()]
        return data

    def __repr__(self):
        return f"<Book {self.isbn} - {self.title}>"

