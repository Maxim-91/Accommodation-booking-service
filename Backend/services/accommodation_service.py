from datetime import date
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from custom_exceptions.forbidden_exception import ForbiddenException
from custom_exceptions.not_found_exception import NotFoundException
from dtos.accommodations import CreateAccommodationReq, UpdateAccommodationReq
from models import Accommodation, Amenity, Booking
from custom_exceptions.booking_conflict_exception import BookingConflictException


class AccommodationService:
    def __init__(self, repository: Session):
        self._repository = repository


    def get_all(
        self,
        check_in: date | None = None,
        check_out: date | None = None,
        guests: int | None = None,
    ) -> list[Accommodation]:

        if (check_in is None) != (check_out is None):
            raise BookingConflictException("Both check-in and check-out dates are required")

        if check_in is not None and check_out is not None:
            if check_in < date.today():
                raise BookingConflictException("Check-in cannot be in the past")

            if check_out <= check_in:
                raise BookingConflictException("Check-out must be after check-in")

        if guests is not None and guests < 1:
            raise BookingConflictException("Guest count must be positive")

        statement = (select(Accommodation).options(selectinload(Accommodation.amenities)).order_by(Accommodation.id))

        if guests is not None:
            statement = statement.where(
                Accommodation.max_guests >= guests,
                Accommodation.is_active.is_(True),
            )

        if check_in is not None and check_out is not None:
            conflicting_booking = (
                select(Booking.id)
                .where(
                    Booking.accommodation_id == Accommodation.id,
                    Booking.status != "cancelled",
                    Booking.check_in < check_out,
                    Booking.check_out > check_in,
                )
                .exists()
            )

            statement = statement.where(
                Accommodation.is_active.is_(True),
                ~conflicting_booking,
            )

        return list(
            self._repository.scalars(statement).all()
        )

    def get_by_id(self, accommodation_id: int) -> Accommodation:
        statement = (
            select(Accommodation)
            .options(selectinload(Accommodation.amenities))
            .where(Accommodation.id == accommodation_id)
        )

        accommodation = self._repository.scalars(statement).first()

        if accommodation is None:
            raise NotFoundException(f"Accommodation {accommodation_id} not found")

        return accommodation

    def get_owned_by_id(self, accommodation_id: int, owner_id: int) -> Accommodation:
        accommodation = self.get_by_id(accommodation_id)

        if accommodation.owner_id != owner_id:
            raise ForbiddenException("You do not own this accommodation")

        return accommodation

    def create(self, request: CreateAccommodationReq, owner_id: int) -> Accommodation:
        amenities = self._get_amenities_by_ids(request.amenity_ids)

        accommodation = Accommodation(
            title=request.title,
            description=request.description,
            location=request.location,
            price_per_night=request.price_per_night,
            max_guests=request.max_guests,
            amenities=amenities,
            images=request.images,
            is_active=request.is_active,
            owner_id=owner_id,
        )

        try:
            self._repository.add(accommodation)
            self._repository.commit()
            #self._repository.refresh(accommodation)
        except Exception:
            self._repository.rollback()
            raise

        accommodation_id = accommodation.id
        #return accommodation
        return self.get_by_id(accommodation_id)

    def update(self, accommodation_id: int, request: UpdateAccommodationReq, owner_id: int) -> Accommodation:
        accommodation = self.get_owned_by_id(accommodation_id, owner_id)

        amenities = self._get_amenities_by_ids(request.amenity_ids)

        accommodation.title = request.title
        accommodation.description = request.description
        accommodation.location = request.location
        accommodation.price_per_night = request.price_per_night
        accommodation.max_guests = request.max_guests
        accommodation.amenities = amenities
        accommodation.is_active = request.is_active

        if request.images is not None:
            accommodation.images = request.images

        try:
            self._repository.commit()
            #self._repository.refresh(accommodation)
        except Exception:
            self._repository.rollback()
            raise

        accommodation_id = accommodation.id
        #return accommodation
        return self.get_by_id(accommodation_id)

    def delete(self, accommodation_id: int, owner_id: int) -> None:
        accommodation = self.get_owned_by_id(accommodation_id, owner_id)

        try:
            self._repository.delete(accommodation)
            self._repository.commit()
        except Exception:
            self._repository.rollback()
            raise

    def _get_amenities_by_ids(self, amenity_ids: list[int]) -> list[Amenity]:
        unique_ids = set(amenity_ids)

        if not unique_ids:
            return []

        statement = select(Amenity).where(Amenity.id.in_(unique_ids))
        amenities = list(self._repository.scalars(statement).all())

        if len(amenities) != len(unique_ids):
            raise NotFoundException("One or more amenities were not found")

        return amenities
