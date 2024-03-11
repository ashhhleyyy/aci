#!/usr/bin/env python3
from datetime import datetime

BAD_BOTS = [
    'undici',
    'curl/(.*)',
]

def today() -> str:
    now = datetime.now()
    return format_checkin_date(now)

def format_checkin_date(dt: datetime):
    return f"{dt.strftime('%A')} {dt.day:02} {dt.strftime('%B')}"
