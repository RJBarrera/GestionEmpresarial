import argparse
import getpass

from sqlalchemy import select

from .auth import password_hash
from .database import SessionLocal
from .models import User


def main() -> None:
    parser = argparse.ArgumentParser(description="Crear o actualizar un usuario manual")
    parser.add_argument("--username", required=True)
    parser.add_argument("--name", default="Administrador")
    parser.add_argument("--password")
    args = parser.parse_args()

    username = args.username.strip()
    if not username:
        parser.error("El usuario no puede estar vacio")

    password = args.password
    if password is None:
        password = getpass.getpass("Contraseña: ")
    if len(password) < 12:
        parser.error("La contraseña debe tener al menos 12 caracteres")

    db = SessionLocal()
    try:
        user = db.scalar(select(User).where(User.username == username))
        if user:
            user.name = args.name.strip() or "Administrador"
            user.password_hash = password_hash(password)
            user.active = True
            action = "actualizado"
        else:
            existing_count = db.scalar(select(__import__("sqlalchemy").func.count()).select_from(User))
            user = User(
                username=username,
                name=args.name.strip() or "Administrador",
                password_hash=password_hash(password),
                active=True,
                is_admin=existing_count == 0,
            )
            db.add(user)
            action = "creado"
        db.commit()
        print(f"Usuario '{username}' {action} correctamente.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
