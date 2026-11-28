def test_list_books(client):
    res = client.get("/api/v1/books")
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    assert data["data"]["total"] >= 1


def test_get_book_details(client):
    res = client.get("/api/v1/books/1")
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    assert data["data"]["title"] == "Test Book One"
    assert "copies" in data["data"]
    assert len(data["data"]["copies"]) == 2


def test_create_book_by_librarian(client, librarian_token):
    res = client.post(
        "/api/v1/books",
        headers={"Authorization": f"Bearer {librarian_token}"},
        json={
            "isbn": "978-1111111111",
            "title": "Data Structures in C",
            "edition": "2nd",
            "publication_year": 2023,
            "copies_count": 3
        }
    )
    assert res.status_code == 201
    data = res.get_json()
    assert data["success"] is True
    assert data["data"]["total_copies"] == 3
    assert data["data"]["available_copies"] == 3

