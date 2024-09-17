import aiohttp
import certifi
import ssl

from datetime import datetime

from fastapi import APIRouter

from .utils import format_checkin_date

router = APIRouter(prefix='/3p-proxy')

def reformat_reject_date(date: str):
    return format_checkin_date(datetime.strptime(date, '%a %b %d %Y'))

def make_client_session():
    ssl_context = ssl.create_default_context(cafile=certifi.where())
    return aiohttp.ClientSession(headers={'User-Agent': 'Mozilla 5.0 (compatible); aci-backend/1.0 (+https://git.ashhhleyyy.dev/ash/aci)'}, connector=aiohttp.TCPConnector(ssl=ssl_context))

@router.get('/reject')
async def reject_proxy(date: str, time: str, activity: str, space: str):
    """We proxy the rejectdopamine API to maintain user pivacy (the extension does not transmit user IP addresses to third-party services)"""
    # async with make_client_session() as session:
    #     async with session.get('https://rejectdopamine.com/api/app/active/yrk/cs/1') as resp:
    #         response = await resp.json()
    #         activities = []
    #         if 'sessions' not in response:
    #             return {
    #                 'date': date,
    #                 'time': time,
    #                 'space': space,
    #                 'activity': activity,
    #                 'codes': [],
    #             }
    #         for session in response['sessions']:
    #             if reformat_reject_date(session['startDate']) == date and time == f'{session["startTime"]} - {session["endTime"]}' and session['location'] in space:
    #                 # Likely a correct result, let's return it
    #                 return {
    #                     'date': date,
    #                     'time': time,
    #                     'space': space,
    #                     'activity': activity,
    #                     'codes': list(map(lambda c: {'code': f'{c["checkinCode"]:06}', 'score': 0}, session['codes']))
    #                 }
    return {
        'date': date,
        'time': time,
        'space': space,
        'activity': activity,
        'codes': [],
    }

@router.get('/shrine-checkout')
async def shrine_checkout_proxy(date: str, time: str, activity: str, space: str):
    """We proxy the checkout.theshrine.net API to maintain user privacy (the extension does not transmit user IP address to third-party services)"""
    async with make_client_session() as session:
        async with session.post('https://checkout.theshrine.net/api/activity/ext/id', json={
                'date': date,
                'time': time,
                'activity': activity,
                'space': space,
        }) as resp:
            response = await resp.json()
            external_id = response['externalId']
        async with session.get(f'https://checkout.theshrine.net/api/activity/ext/{external_id}/codes') as resp:
            response = await resp.json()
            return {
                'date': date,
                'time': time,
                'space': space,
                'activity': activity,
                'codes': list(map(lambda c: {'code': c['code'], 'score': 0}, response['codes']))
            }
