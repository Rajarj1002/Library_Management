from sqlalchemy import or_
from app.extensions import db
from app.models.book import Book
from app.models.book_copy import BookCopy
from app.models.category import Category
from app.models.author import Author
from app.models.publisher import Publisher
from app.utils.qr_generator import generate_qr_for_copy
from app.utils.audit import log_activity


def get_all_books(search=None, category_id=None, author_id=None, available_only=False, page=1, per_page=12):
    """Catalog discovery with multi-vector search and filtering."""
    query = Book.query

    if search:
        search_pattern = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Book.title.ilike(search_pattern),
                Book.isbn.ilike(search_pattern),
                Book.subtitle.ilike(search_pattern),
                Book.authors.any(Author.name.ilike(search_pattern))
            )
        )

    if category_id:
        query = query.filter(Book.category_id == category_id)

    if author_id:
        query = query.filter(Book.authors.any(Author.author_id == author_id))

    # Paginate
    pagination = query.order_by(Book.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )

    items = []
    for book in pagination.items:
        # Filter available copies if requested
        if available_only and book.available_copies_count == 0:
            continue
        items.append(book.to_dict(include_copies=True))

    return {
        "items": items,
        "total": pagination.total,
        "page": pagination.page,
        "pages": pagination.pages,
        "has_next": pagination.has_next,
        "has_prev": pagination.has_prev
    }


def get_book_by_id(book_id: int):
    """Retrieve full book information including all physical copies."""
    book = db.session.get(Book, book_id)
    if not book:
        return None
    return book.to_dict(include_copies=True)


def create_new_book(data: dict, actor_user_id: int):
    """Create a new book record and its initial physical inventory copies."""
    isbn = data.get("isbn", "").strip()
    title = data.get("title", "").strip()
    category_id = data.get("category_id")
    new_category_name = data.get("new_category_name", "").strip()
    publisher_id = data.get("publisher_id")
    author_ids = list(data.get("author_ids", []))
    author_name = data.get("author_name", "").strip()
    total_copies_to_add = int(data.get("copies_count", 1))

    if not isbn or not title:
        return None, "ISBN and Title are required."

    if Book.query.filter_by(isbn=isbn).first():
        return None, f"A book with ISBN {isbn} already exists."

    try:
        # Resolve category by ID or by name (auto-creating if needed)
        category_name = (data.get("category_name") or "").strip()
        target_cat_name = new_category_name or category_name

        if category_id and str(category_id).isdigit():
            cat_obj = db.session.get(Category, int(category_id))
            if cat_obj:
                category_id = cat_obj.category_id
            elif target_cat_name:
                existing_cat = Category.query.filter(Category.name.ilike(target_cat_name)).first()
                if existing_cat:
                    category_id = existing_cat.category_id
                else:
                    new_cat = Category(name=target_cat_name, description=f"{target_cat_name} collection")
                    db.session.add(new_cat)
                    db.session.flush()
                    category_id = new_cat.category_id
        elif target_cat_name:
            existing_cat = Category.query.filter(Category.name.ilike(target_cat_name)).first()
            if existing_cat:
                category_id = existing_cat.category_id
            else:
                new_cat = Category(name=target_cat_name, description=f"{target_cat_name} collection")
                db.session.add(new_cat)
                db.session.flush()
                category_id = new_cat.category_id
        else:
            category_id = None

        # Handle author creation on-the-fly
        if author_name:
            existing_author = Author.query.filter(Author.name.ilike(author_name)).first()
            if not existing_author:
                new_author = Author(name=author_name)
                db.session.add(new_author)
                db.session.flush()
                author_ids.append(new_author.author_id)
            else:
                if existing_author.author_id not in author_ids:
                    author_ids.append(existing_author.author_id)

        book = Book(
            isbn=isbn,
            title=title,
            subtitle=data.get("subtitle"),
            category_id=category_id,
            publisher_id=publisher_id,
            edition=data.get("edition"),
            publication_year=data.get("publication_year"),
            language=data.get("language", "English"),
            description=data.get("description"),
            shelf_location=data.get("shelf_location"),
        )

        # Associate authors
        if author_ids:
            authors = Author.query.filter(Author.author_id.in_(author_ids)).all()
            book.authors = authors

        db.session.add(book)
        db.session.flush()

        # Generate physical copies with unique accession numbers
        clean_isbn_tail = isbn.replace("-", "")[-5:]
        for i in range(1, total_copies_to_add + 1):
            accession_number = f"ACC-{clean_isbn_tail}-{i:03d}"
            # Ensure uniqueness
            existing_count = BookCopy.query.filter_by(accession_number=accession_number).count()
            if existing_count > 0:
                accession_number = f"ACC-{clean_isbn_tail}-{book.book_id}-{i:03d}"

            # Generate QR code
            qr_path = None
            try:
                qr_path = generate_qr_for_copy(accession_number)
            except Exception as e:
                print(f"QR generation failed for {accession_number}: {e}")

            copy = BookCopy(
                book_id=book.book_id,
                accession_number=accession_number,
                qr_code_path=qr_path,
                status="available",
                condition_notes="New"
            )
            db.session.add(copy)

        db.session.commit()

        log_activity(
            user_id=actor_user_id,
            action="BOOK_CREATED",
            table_name="books",
            record_id=book.book_id,
            details={"title": title, "isbn": isbn, "copies": total_copies_to_add}
        )

        return book.to_dict(include_copies=True), None
    except Exception as e:
        db.session.rollback()
        return None, str(e)

