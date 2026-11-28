from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.services.book_service import get_all_books, get_book_by_id, create_new_book
from app.models.category import Category
from app.models.author import Author
from app.models.publisher import Publisher
from app.utils.decorators import staff_required

book_bp = Blueprint("books", __name__, url_prefix="/api/v1/books")


@book_bp.route("", methods=["GET"])
def list_books():
    """Public/student catalogue search with filters and pagination."""
    search = request.args.get("search")
    category_id = request.args.get("category_id", type=int)
    author_id = request.args.get("author_id", type=int)
    available_only = request.args.get("available_only", type=bool, default=False)
    page = request.args.get("page", type=int, default=1)
    per_page = request.args.get("per_page", type=int, default=12)

    result = get_all_books(
        search=search,
        category_id=category_id,
        author_id=author_id,
        available_only=available_only,
        page=page,
        per_page=per_page
    )
    return jsonify({"success": True, "data": result}), 200


@book_bp.route("/<int:book_id>", methods=["GET"])
def get_book(book_id: int):
    """Retrieve book details and physical copies."""
    book = get_book_by_id(book_id)
    if not book:
        return jsonify({"success": False, "message": "Book not found."}), 404
    return jsonify({"success": True, "data": book}), 200


@book_bp.route("", methods=["POST"])
@staff_required()
def add_book():
    """Staff only: Add a new book title and initial physical copies."""
    data = request.get_json() or {}
    actor_id = int(get_jwt_identity())
    result, error = create_new_book(data, actor_user_id=actor_id)
    if error:
        return jsonify({"success": False, "message": error}), 400
    return jsonify({"success": True, "message": "Book created successfully.", "data": result}), 201


DEFAULT_CATEGORIES = [
    ("Computer Science", "Core CS, Data Structures, Algorithms and Programming"),
    ("Artificial Intelligence & ML", "Machine Learning, Deep Learning, NLP, and AI Systems"),
    ("Data Science & Big Data", "Data Analytics, Business Intelligence, Spark, and Visualization"),
    ("Cyber Security & Cryptography", "Information Security, Ethical Hacking, Network Defense, and Cryptography"),
    ("Cloud Computing & DevOps", "AWS, Azure, Docker, Kubernetes, CI/CD, and Distributed Systems"),
    ("Web & Mobile Development", "Full-Stack Development, React, Node, Android, iOS, and API Design"),
    ("Database Systems", "Relational Databases, SQL, NoSQL, NewSQL, and High-Performance Storage"),
    ("Computer Networks & IoT", "Networking Protocols, Internet of Things, Embedded Systems, and Wireless"),
    ("Software Engineering", "Design Patterns, Clean Architecture, Agile, and System Design"),
    ("Electronics & Hardware", "Circuit Theory, Digital Electronics, VLSI, Microprocessors, and Embedded Systems"),
    ("Mechanical Engineering", "Thermodynamics, Fluid Mechanics, Robotics, CAD/CAM, and Manufacturing"),
    ("Civil Engineering", "Structural Analysis, Construction Management, Surveying, and Materials"),
    ("Mathematics & Statistics", "Linear Algebra, Calculus, Discrete Mathematics, Probability, and Statistics"),
    ("Physics & Applied Sciences", "Quantum Mechanics, Optics, Classical Mechanics, and Materials Science"),
    ("Business & Management", "Project Management, Financial Accounting, Operations, and Marketing"),
    ("Competitive Exams & Career", "GATE, GRE, Aptitude, Soft Skills, and Career Development"),
]


def ensure_default_categories():
    """Auto-populate the 16 standard categories into database if missing."""
    from app.extensions import db
    try:
        existing = {c.name.strip().lower() for c in Category.query.all()}
        added = False
        for name, desc in DEFAULT_CATEGORIES:
            if name.strip().lower() not in existing:
                db.session.add(Category(name=name, description=desc))
                added = True
        if added:
            db.session.commit()
    except Exception as e:
        db.session.rollback()


@book_bp.route("/meta/categories", methods=["GET"])
def get_categories():
    ensure_default_categories()
    categories = Category.query.order_by(Category.name.asc()).all()
    return jsonify({"success": True, "data": [c.to_dict() for c in categories]}), 200


@book_bp.route("/meta/categories", methods=["POST"])
@staff_required()
def add_category():
    """Staff only: Create a new book category."""
    from app.extensions import db
    data = request.get_json() or {}
    name = data.get("name", "").strip()
    description = data.get("description", "").strip()
    if not name:
        return jsonify({"success": False, "message": "Category name is required."}), 400

    existing = Category.query.filter(Category.name.ilike(name)).first()
    if existing:
        return jsonify({
            "success": True,
            "message": "Category already exists.",
            "data": existing.to_dict()
        }), 200

    try:
        new_cat = Category(name=name, description=description or f"{name} collection")
        db.session.add(new_cat)
        db.session.commit()
        return jsonify({
            "success": True,
            "message": f"Category '{name}' created successfully.",
            "data": new_cat.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "message": str(e)}), 500


@book_bp.route("/meta/authors", methods=["GET"])
def get_authors():
    authors = Author.query.order_by(Author.name.asc()).all()
    return jsonify({"success": True, "data": [a.to_dict() for a in authors]}), 200


@book_bp.route("/meta/publishers", methods=["GET"])
def get_publishers():
    publishers = Publisher.query.order_by(Publisher.name.asc()).all()
    return jsonify({"success": True, "data": [p.to_dict() for p in publishers]}), 200

