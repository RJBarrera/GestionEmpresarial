"""Inicialización explícita para desarrollo. En producción usar migraciones Alembic."""
from .database import Base, engine
from . import models  # noqa: F401 - registra tablas
from sqlalchemy import inspect, text

if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    inspector = inspect(engine)
    if "users" in inspector.get_table_names():
        columns = {column["name"] for column in inspector.get_columns("users")}
        if "is_admin" not in columns:
            with engine.begin() as connection:
                connection.execute(text(
                    "ALTER TABLE users ADD COLUMN is_admin BOOLEAN NOT NULL DEFAULT FALSE"
                ))
                connection.execute(text(
                    "UPDATE users SET is_admin = TRUE "
                    "WHERE id = (SELECT MIN(id) FROM users)"
                ))
        else:
            with engine.begin() as connection:
                admin_count = connection.execute(text(
                    "SELECT COUNT(*) FROM users WHERE is_admin = TRUE"
                )).scalar_one()
                if admin_count == 0:
                    connection.execute(text(
                        "UPDATE users SET is_admin = TRUE "
                        "WHERE id = (SELECT MIN(id) FROM users)"
                    ))
    print("Tablas creadas/verificadas en PostgreSQL.")
