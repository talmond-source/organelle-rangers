"""Show the TestFlight tester's state and (re)send their email invitation."""
import os
from asc import call, APP_ID
EMAIL = os.environ["TESTER_EMAIL"]
ts = call("GET", f"/betaTesters?filter[email]={EMAIL}&filter[apps]={APP_ID}")["data"]
for t in ts:
    print("tester", t["id"], {k: t["attributes"].get(k) for k in ("email", "inviteType", "state")})
    r = call("POST", "/betaTesterInvitations", {"data": {"type": "betaTesterInvitations", "relationships": {
        "app": {"data": {"type": "apps", "id": APP_ID}}, "betaTester": {"data": {"type": "betaTesters", "id": t["id"]}}}}}, ok_codes=(409, 422))
    print("invite sent" if "error" not in r else "invite: " + r["error"][:400])
if not ts: print("no tester found for", EMAIL)
