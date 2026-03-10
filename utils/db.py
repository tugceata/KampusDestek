import psycopg2
import psycopg2.extras
import os

def get_db():
    """Veritabani baglantisi olusturur ve dondurur."""
    conn = psycopg2.connect(os.getenv("DATABASE_URL"))
    return conn


def query_db(sql, params=None, one=False):
    """SELECT sorgusu calistirir, sonuclari dict olarak dondurur."""
    conn = get_db()
    try:
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute(sql, params)
        if one:
            result = cur.fetchone()
        else:
            result = cur.fetchall()
        return result
    finally:
        conn.close()


def execute_db(sql, params=None):
    """INSERT/UPDATE/DELETE sorgusu calistirir."""
    conn = get_db()
    try:
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute(sql, params)
        conn.commit()
        # INSERT ise eklenen kaydi dondur
        try:
            result = cur.fetchone()
            return result
        except Exception:
            return None
    finally:
        conn.close()
