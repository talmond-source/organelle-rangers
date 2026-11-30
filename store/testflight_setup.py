"""Make an internal TestFlight group that gets every build automatically, and put the account holder in it."""
import os, sys, time
from asc import call, APP_ID
EMAIL, FIRST, LAST = os.environ["TESTER_EMAIL"], os.environ.get("TESTER_FIRST", ""), os.environ.get("TESTER_LAST", "")
groups = call("GET", f"/apps/{APP_ID}/betaGroups?limit=50")["data"]
g = next((x for x in groups if x["attributes"]["name"] == "Me"), None)
if not g:
    g = call("POST", "/betaGroups", {"data": {"type": "betaGroups", "attributes": {"name": "Me", "isInternalGroup": True, "hasAccessToAllBuilds": True},
        "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}})["data"]
print("group", g["id"], g["attributes"].get("isInternalGroup"), g["attributes"].get("hasAccessToAllBuilds"))
call("POST", "/betaTesters", {"data": {"type": "betaTesters", "attributes": {"email": EMAIL, "firstName": FIRST, "lastName": LAST},
    "relationships": {"betaGroups": {"data": [{"type": "betaGroups", "id": g["id"]}]}}}}, ok_codes=(409,))
print("testers", [t["attributes"]["email"] for t in call("GET", f"/betaGroups/{g['id']}/betaTesters")["data"]])
for b in call("GET", f"/builds?filter[app]={APP_ID}&sort=-uploadedDate&limit=5")["data"]:
    a = b["attributes"]; print("build", a["version"], a["processingState"], a.get("usesNonExemptEncryption"))
