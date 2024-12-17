#!/usr/bin/env python3
import os
import sqlite3

def run_migrations():
    path = os.getenv('DATABASE_PATH', './checkin.db')
    conn = sqlite3.connect(path)
    db = conn.cursor()

    try:
        db.execute("CREATE TABLE IF NOT EXISTS code_results (date text, time text, space text, activity text, code text, result boolean)")
    finally:
        db.close()
        conn.close()
