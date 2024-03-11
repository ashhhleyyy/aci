import aiohttp
import certifi
import ssl

from datetime import datetime

from fastapi import APIRouter

from .utils import format_checkin_date

router = APIRouter(prefix='/3p-proxy')

def reformat_reject_date(date: str):
    return format_checkin_date(datetime.strptime(date, '%a %b %d %Y'))

@router.get('/reject')
async def reject_proxy(date: str, time: str, activity: str, space: str):
    """We proxy the rejectdopamine API to maintain user pivacy (the extension does not transmit user IP addresses to third-party services)"""
    ssl_context = ssl.create_default_context(cafile=certifi.where())
    async with aiohttp.ClientSession(headers={'User-Agent': 'Mozilla 5.0 (compatible); aci-backend/1.0 (+https://git.ashhhleyyy.dev/ash/aci)'}, connector=aiohttp.TCPConnector(ssl=ssl_context)) as session:
        async with session.get('https://rejectdopamine.com/api/app/active/yrk/cs/1') as resp:
            response = await resp.json()
            activities = []
            if 'sessions' not in response:
                return {
                    'date': date,
                    'time': time,
                    'space': space,
                    'activity': activity,
                    'codes': [],
                }
            for session in response['sessions']:
                if reformat_reject_date(session['startDate']) == date and time == f'{session["startTime"]} - {session["endTime"]}' and session['location'] in space:
                    # Likely a correct result, let's return it
                    return {
                        'date': date,
                        'time': time,
                        'space': space,
                        'activity': activity,
                        'codes': list(map(lambda c: {'code': f'{c["checkinCode"]:06}', 'score': 0}, session['codes']))
                    }
    return {
        'date': date,
        'time': time,
        'space': space,
        'activity': activity,
        'codes': [],
    }
