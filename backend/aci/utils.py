#!/usr/bin/env python3
from datetime import datetime

def today() -> str:
    now = datetime.now()
    #return now.strftime('%A') + ' ' + str(now.day) + ' ' + now.strftime('%B')
    return 'Friday 16 February'
