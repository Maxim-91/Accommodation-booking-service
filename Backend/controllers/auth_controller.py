from typing import Annotated
from fastapi import APIRouter, Depends, status
from dependencies import get_logged_in_user
from dtos.login import LoginRequest, LoginResponse
from dtos.registration import RegistrationRequest, RegistrationResponse
from factories.services import user_service_factory
from models import User
from services.user_service import UserService


router = APIRouter(prefix="/api/auth", tags=["authentication"])
UserServiceDep = Annotated[UserService, Depends(user_service_factory)]
CurrentUser = Annotated[User, Depends(get_logged_in_user)]


@router.post(
    "/register",
    response_model=RegistrationResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user",
)
def register_user(request: RegistrationRequest, service: UserServiceDep) -> RegistrationResponse:
    return service.register(full_name=request.full_name, email=str(request.email), password=request.password)

@router.post(
    "/login",
    response_model=LoginResponse,
    status_code=status.HTTP_200_OK,
    summary="User login",
)
def login_user(request: LoginRequest, service: UserServiceDep) -> LoginResponse:
    token = service.login(email=str(request.email), password=request.password)
    return LoginResponse(access_token=token)

@router.get(
    "/me",
    response_model=RegistrationResponse,
    status_code=status.HTTP_200_OK,
    summary="Get the current authenticated user",
)
def get_current_user(current_user: CurrentUser) -> RegistrationResponse:
    return RegistrationResponse.model_validate(current_user)
