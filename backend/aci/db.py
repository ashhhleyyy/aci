#!/usr/bin/env python3

import sqlite3

def get_db():
    conn = sqlite3.connect('./checkin.db')
    db = conn.cursor()
    try:
        yield db
    finally:
        conn.commit()
        db.close()
        conn.close()
