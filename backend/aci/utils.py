#!/usr/bin/env python3
from datetime import datetime

def today() -> str:
    now = datetime.now()
    return f"{now.strftime('%A')} {now.day:02} {now.strftime('%B')}"
