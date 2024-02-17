# Privacy policy

Here is a list of all the components of this project and the data they collect:

- Backend - logs requests, including the IP address of the reverse proxy. Also stores codes which are submitted to the service.
- NGINX - logs all requests, including IP client addresses for monitoring and rate limiting.
- Browser extension - collects data from requests made on the checkin domain. the data is anonymous (just the code and details about the session it corresponds to) and is only ever sent to the backend.

## Additional details

After 7 days, checkin session information is anonymised by replacing the details with randomised IDs, such that the data about code submissions can still be correlated, but not including any details such as textual descriptions of the activity.

