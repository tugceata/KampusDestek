import psycopg2
import psycopg2.extras
import os


def get_db():
    database_url = os.getenv("DATABASE_URL")

    if not database_url:
        raise RuntimeError("DATABASE_URL not set")

    return psycopg2.connect(database_url)


def query_db(sql, params=None, one=False):

    conn = get_db()

    try:
        with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
            cur.execute(sql, params)

            if one:
                return cur.fetchone()

            return cur.fetchall()

    finally:
        conn.close()


def execute_db(sql, params=None):

    conn = get_db()

    try:
        with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:

            cur.execute(sql, params)

            conn.commit()

            if cur.description:
                return cur.fetchone()

            return None

    except Exception as e:

        conn.rollback()
        raise e

    finally:
        conn.close()
