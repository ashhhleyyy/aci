#!/usr/bin/env python3

import os
import sqlite3

def get_db():
    path = os.getenv('DATABASE_PATH', './checkin.db')
    conn = sqlite3.connect(path)
    db = conn.cursor()
    try:
        yield db
    finally:
        conn.commit()
        db.close()
        conn.close()
