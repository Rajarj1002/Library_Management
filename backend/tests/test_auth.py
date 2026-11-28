def test_health_endpoint(client):
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    data = res.get_json()
    assert data["status"] == "healthy"


def test_login_success(client):
    res = client.post("/api/v1/auth/login", json={
        "email": "student@test.com",
        "password": "Student@123"
    })
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    assert "access_token" in data["data"]
    assert data["data"]["user"]["role"] == "student"


def test_login_invalid_password(client):
    res = client.post("/api/v1/auth/login", json={
        "email": "student@test.com",
        "password": "WrongPassword"
    })
    assert res.status_code == 401
    data = res.get_json()
    assert data["success"] is False


def test_student_self_registration(client):
    res = client.post("/api/v1/auth/register", json={
        "email": "newstudent@test.com",
        "password": "Password@123",
        "register_number": "STU999",
        "student_name": "New Enrolled Student",
        "department": "IT",
        "course": "B.Tech",
        "year_of_study": 2,
        "phone": "9998887776"
    })
    assert res.status_code == 201
    data = res.get_json()
    assert data["success"] is True

    # Test login with newly registered student
    login_res = client.post("/api/v1/auth/login", json={
        "email": "newstudent@test.com",
        "password": "Password@123"
    })
    assert login_res.status_code == 200


def test_role_access_control(client, student_token, admin_token):
    # Student attempting to create a librarian -> should be 403 Forbidden
    res = client.post(
        "/api/v1/auth/librarians",
        headers={"Authorization": f"Bearer {student_token}"},
        json={
            "email": "unauthorized_lib@test.com",
            "password": "Password@123",
            "employee_id": "LIB-999",
            "full_name": "Unauthorized Staff"
        }
    )
    assert res.status_code == 403

    # Admin attempting to create a librarian -> should succeed (201 Created)
    admin_res = client.post(
        "/api/v1/auth/librarians",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "email": "authorized_lib@test.com",
            "password": "Password@123",
            "employee_id": "LIB-999",
            "full_name": "Authorized Staff"
        }
    )
    assert admin_res.status_code == 201

