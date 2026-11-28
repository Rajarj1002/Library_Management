from datetime import datetime, timedelta
from app.extensions import db
from app.models.book_issue import BookIssue


def test_issue_and_return_cycle(client, librarian_token):
    # 1. Issue copy ACC-TEST-001 to student STU001
    issue_res = client.post(
        "/api/v1/circulation/issue",
        headers={"Authorization": f"Bearer {librarian_token}"},
        json={
            "accession_number": "ACC-TEST-001",
            "register_number": "STU001",
            "notes": "Regular issue"
        }
    )
    assert issue_res.status_code == 201
    issue_data = issue_res.get_json()["data"]
    assert issue_data["status"] == "active"
    assert issue_data["accession_number"] == "ACC-TEST-001"

    # 2. Attempt to issue the SAME copy again -> Must fail (400)
    conflict_res = client.post(
        "/api/v1/circulation/issue",
        headers={"Authorization": f"Bearer {librarian_token}"},
        json={
            "accession_number": "ACC-TEST-001",
            "register_number": "STU001"
        }
    )
    assert conflict_res.status_code == 400
    assert "not available" in conflict_res.get_json()["message"]

    # 3. Return the copy -> status should become returned, and copy should become available
    return_res = client.post(
        "/api/v1/circulation/return",
        headers={"Authorization": f"Bearer {librarian_token}"},
        json={
            "accession_number": "ACC-TEST-001",
            "notes": "Returned on time"
        }
    )
    assert return_res.status_code == 200
    ret_data = return_res.get_json()["data"]
    assert ret_data["status"] == "returned"


def test_overdue_fine_calculation(client, librarian_token, app):
    # Issue copy ACC-TEST-002 to student STU001
    client.post(
        "/api/v1/circulation/issue",
        headers={"Authorization": f"Bearer {librarian_token}"},
        json={
            "accession_number": "ACC-TEST-002",
            "register_number": "STU001"
        }
    )

    # Manually backdate the due_date by 5 days inside app context
    with app.app_context():
        issue = BookIssue.query.filter_by(status="active").first()
        issue.due_date = datetime.utcnow() - timedelta(days=5)
        db.session.commit()

    # Now return the overdue copy
    return_res = client.post(
        "/api/v1/circulation/return",
        headers={"Authorization": f"Bearer {librarian_token}"},
        json={"accession_number": "ACC-TEST-002"}
    )
    assert return_res.status_code == 200
    ret_data = return_res.get_json()["data"]
    assert "fine" in ret_data
    # 5 days * 5.0 fine_per_day = 25.0
    assert ret_data["fine"]["amount"] >= 25.0


def test_issue_and_return_by_isbn(client, librarian_token):
    """Verify that librarians can issue and return copies by Book ISBN directly."""
    # Issue using the Book ISBN '978-0000000001'
    issue_res = client.post(
        "/api/v1/circulation/issue",
        headers={"Authorization": f"Bearer {librarian_token}"},
        json={
            "accession_number": "978-0000000001",
            "register_number": "STU001"
        }
    )
    assert issue_res.status_code == 201
    issue_data = issue_res.get_json()["data"]
    assert issue_data["status"] == "active"
    assert issue_data["book_title"] == "Test Book One"

    # Return using the Book ISBN (returned on time, so no fine)
    return_res = client.post(
        "/api/v1/circulation/return",
        headers={"Authorization": f"Bearer {librarian_token}"},
        json={"accession_number": "978-0000000001"}
    )
    assert return_res.status_code == 200
    ret_data = return_res.get_json()["data"]
    assert ret_data["status"] == "returned"
    assert ret_data.get("fine") is None

