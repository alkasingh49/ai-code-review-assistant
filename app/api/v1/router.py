from fastapi import APIRouter

from app.api.v1.endpoints import auth, code_reviews, health, users

api_router = APIRouter()

api_router.include_router(
    health.router,
    tags=["Health"],
)

api_router.include_router(
    auth.router,
    prefix="/auth",
    tags=["Authentication"],
)

api_router.include_router(
    users.router,
    prefix="/users",
    tags=["Users"],
)

api_router.include_router(
    code_reviews.router,
    prefix="/code-reviews",
    tags=["Code Reviews"],
)
