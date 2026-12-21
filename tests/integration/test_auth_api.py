def test_user_registration_success(test_client):
    response = test_client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "New User",
            "email": "newuser@example.com",
            "password": "StrongPassword123",
        },
    )

    assert response.status_code == 201
    assert response.json()["email"] == "newuser@example.com"
    assert "hashed_password" not in response.json()


def test_duplicate_registration_returns_409(test_client):
    user_data = {
        "full_name": "Duplicate User",
            "email": "duplicate@example.com",
        "password": "StrongPassword123",
    }

    first_response = test_client.post(
        "/api/v1/auth/register",
        json=user_data,
    )

    second_response = test_client.post(
        "/api/v1/auth/register",
        json=user_data,
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 409


def test_user_login_success(test_client):
    test_client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Login User",
            "email": "login@example.com",
            "password": "StrongPassword123",
        },
    )

    response = test_client.post(
        "/api/v1/auth/login",
        json={
            "full_name": "Login User",
            "email": "login@example.com",
            "password": "StrongPassword123",
        },
    )

    assert response.status_code == 200
    assert "access_token" in response.json()
    assert response.json()["token_type"] == "bearer"


def test_user_login_wrong_password(test_client):
    test_client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Wrong Password User",
            "email": "wrongpass@example.com",
            "password": "StrongPassword123",
        },
    )

    response = test_client.post(
        "/api/v1/auth/login",
        json={
            "full_name": "Wrong Password User",
            "email": "wrongpass@example.com",
            "password": "WrongPassword123",
        },
    )

    assert response.status_code == 401


def test_protected_profile_with_valid_token(test_client):
    test_client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Profile User",
            "email": "profile@example.com",
            "password": "StrongPassword123",
        },
    )

    login = test_client.post(
        "/api/v1/auth/login",
        json={
            "full_name": "Profile User",
            "email": "profile@example.com",
            "password": "StrongPassword123",
        },
    )

    token = login.json()["access_token"]

    response = test_client.get(
        "/api/v1/users/me",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json()["email"] == "profile@example.com"
    assert "hashed_password" not in response.json()


def test_protected_profile_without_token(test_client):
    response = test_client.get("/api/v1/users/me")

    assert response.status_code == 401
