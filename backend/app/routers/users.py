from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..auth import password_hash, require_admin
from ..database import get_db
from ..models import User
from ..schemas import UserCreateInput, UserOut, UserUpdateInput

router = APIRouter(
    prefix="/users",
    tags=["Usuarios"],
    dependencies=[Depends(require_admin)],
)


@router.get("", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db)):
    return db.scalars(select(User).order_by(User.id.asc())).all()


@router.post("", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(payload: UserCreateInput, db: Session = Depends(get_db)):
    user = User(
        username=payload.username,
        name=payload.name,
        password_hash=password_hash(payload.password),
        active=True,
    )
    db.add(user)
    try:
        db.commit()
        db.refresh(user)
        return user
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe un usuario con ese nombre",
        )


@router.put("/{ident}", response_model=UserOut)
def update_user(ident: int, payload: UserUpdateInput, db: Session = Depends(get_db)):
    user = db.get(User, ident)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    user.username = payload.username
    user.name = payload.name
    if payload.password:
        user.password_hash = password_hash(payload.password)

    try:
        db.commit()
        db.refresh(user)
        return user
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe un usuario con ese nombre",
        )


@router.patch("/{ident}/enable", response_model=UserOut)
def enable_user(ident: int, db: Session = Depends(get_db)):
    user = db.get(User, ident)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    user.active = True
    db.commit()
    db.refresh(user)
    return user


@router.patch("/{ident}/disable", response_model=UserOut)
def disable_user(
    ident: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.get(User, ident)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    if user.id == current_user.id:
        raise HTTPException(
            status_code=409,
            detail="No puedes deshabilitar tu propia sesión",
        )

    active_count = db.scalar(
        select(func.count()).select_from(User).where(User.active.is_(True))
    )
    if user.active and active_count <= 1:
        raise HTTPException(
            status_code=409,
            detail="Debe quedar al menos un usuario activo",
        )

    user.active = False
    db.commit()
    db.refresh(user)
    return user


@router.delete("/{ident}")
def delete_user(
    ident: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.get(User, ident)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    if user.id == current_user.id:
        raise HTTPException(
            status_code=409,
            detail="No puedes eliminar tu propia sesión",
        )

    active_count = db.scalar(
        select(func.count()).select_from(User).where(User.active.is_(True))
    )
    if user.active and active_count <= 1:
        raise HTTPException(
            status_code=409,
            detail="Debe quedar al menos un usuario activo",
        )

    db.delete(user)
    db.commit()
    return {"message": "Usuario eliminado correctamente"}
