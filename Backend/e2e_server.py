import os
from pathlib import Path

import uvicorn

from alembic import command
from alembic.config import Config
from dotenv import load_dotenv
from sqlalchemy.engine import make_url


BACKEND_DIR = Path(__file__).resolve().parent
ROOT_DIR = BACKEND_DIR.parent

E2E_DATABASE_NAME = "accommodation_e2e_test"


def main() -> None:
    # Load local test configuration.
    # Existing CI environment variables take precedence.
    load_dotenv(
        ROOT_DIR / ".env.test",
        override=False,
    )

    database_url = os.getenv("E2E_DATABASE_URL")

    if not database_url:
        raise RuntimeError(
            "E2E_DATABASE_URL is not set. "
            "Configure it in .env.test or CI."
        )

    url = make_url(database_url)

    if url.get_backend_name() != "postgresql":
        raise RuntimeError(
            "E2E tests require PostgreSQL."
        )

    if url.database != E2E_DATABASE_NAME:
        raise RuntimeError(
            f"E2E tests require the dedicated "
            f"{E2E_DATABASE_NAME} database."
        )

    token_key = os.getenv("TOKEN_KEY")

    if not token_key:
        raise RuntimeError(
            "TOKEN_KEY is not set for E2E testing."
        )

    # Configure the isolated E2E process.
    os.environ["DATABASE_URL"] = database_url
    os.environ["TOKEN_ALGORITHM"] = "HS512"

    os.chdir(BACKEND_DIR)

    # Apply database migrations.
    config = Config(
        str(BACKEND_DIR / "alembic.ini")
    )

    command.upgrade(config, "head")

    # Import the application only after configuring
    # the isolated database and JWT settings.
    from main import app
    from database import engine
    from sqlalchemy import text

    @app.get("/health/e2e")
    def e2e_health():
        with engine.connect() as connection:
            database_name = connection.execute(
                text("SELECT current_database()")
            ).scalar_one()

        if database_name != E2E_DATABASE_NAME:
            from fastapi import HTTPException

            raise HTTPException(
                status_code=503,
                detail="Incorrect E2E database.",
            )

        return {
            "status": "ok",
            "environment": "e2e",
            "database": database_name,
        }

    uvicorn.run(
        app,
        host="127.0.0.1",
        port=8000,
    )


if __name__ == "__main__":
    main()
