"""App Store releases.  python3 release.py status
Prints the app's App Store versions (and their review state) and its latest builds."""
import sys
from asc import call, APP_ID
task = sys.argv[1] if len(sys.argv) > 1 else "status"
vers = call("GET", f"/apps/{APP_ID}/appStoreVersions?limit=10")["data"]
for v in vers:
    a = v["attributes"]; print("VERSION", a["versionString"], a.get("appStoreState"), a.get("appVersionState"), a.get("releaseType"), v["id"])
    try:
        b = call("GET", f"/appStoreVersions/{v['id']}/build").get("data")
        if b: print("   build", b["attributes"]["version"])
    except Exception: pass
    try:
        sub = call("GET", f"/appStoreVersions/{v['id']}/appStoreVersionSubmission", ok_codes=(404,))
        print("   submission", (sub.get("data") or {}).get("id"))
    except Exception: pass
for b in call("GET", f"/builds?filter[app]={APP_ID}&sort=-uploadedDate&limit=4&include=preReleaseVersion")["data"]:
    a = b["attributes"]; print("BUILD", a["version"], a["processingState"], a.get("uploadedDate"), b["relationships"]["preReleaseVersion"]["data"]["id"] if b["relationships"].get("preReleaseVersion", {}).get("data") else "")
try:
    subs = call("GET", f"/reviewSubmissions?filter[app]={APP_ID}&limit=5")["data"]
    for s in subs: print("REVIEW SUBMISSION", s["id"], s["attributes"].get("state"), s["attributes"].get("submittedDate"))
except Exception as e: print("reviewSubmissions:", e)
