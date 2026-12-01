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

# ---------- auto: ship the update once 1.0 is through review ----------
#   1.0 approved (Pending Developer Release) -> release it to the App Store
#   1.0 on the store, no 1.1 yet            -> create 1.1, attach the newest 1.1 build, add What's New, submit for review
#   anything else (still in review, rejected, 1.1 already submitted) -> just report
UPDATE = "1.1"
WHATS_NEW = """Story mode update!
• Every chapter now opens with a Cell Rescue mission: shooters, top-down missions, boss fights and five brand-new arcade missions (Pore Patrol, Ribosome Rescue, Shipping Rush, Glycolysis Relay and Base-Pair Beat).
• New mission artwork for all 15 chapters.
• Earn 1-3 stars on every mission; your best rating shows on the story map.
• A new opening for the story: meet the Rangers at work, and see where the Phage came from.
• Missions fill the screen on iPhone and iPad, with a new USE button."""
if task == "auto":
    by_ver = {v["attributes"]["versionString"]: v for v in vers}
    first, upd = by_ver.get("1.0"), by_ver.get(UPDATE)
    s1 = first["attributes"]["appStoreState"] if first else None
    print("1.0 is", s1, "| 1.1 is", upd["attributes"]["appStoreState"] if upd else None)
    if s1 == "PENDING_DEVELOPER_RELEASE":
        call("POST", "/appStoreVersionReleaseRequests", {"data": {"type": "appStoreVersionReleaseRequests", "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": first["id"]}}}}})
        print(">> 1.0 was approved: released it to the App Store. 1.1 goes in on the next run, once 1.0 is live."); sys.exit(0)
    if s1 != "READY_FOR_SALE": print(">> waiting: 1.0 has to be approved and live before 1.1 can be submitted."); sys.exit(0)
    if upd and upd["attributes"]["appStoreState"] not in ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED"):
        print(">> 1.1 is already", upd["attributes"]["appStoreState"]); sys.exit(0)
    if not upd:
        upd = call("POST", "/appStoreVersions", {"data": {"type": "appStoreVersions", "attributes": {"platform": "IOS", "versionString": UPDATE, "releaseType": "AFTER_APPROVAL"},
              "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}})["data"]; print(">> created version", UPDATE)
    builds = call("GET", f"/builds?filter[app]={APP_ID}&filter[preReleaseVersion.version]={UPDATE}&filter[processingState]=VALID&sort=-uploadedDate&limit=1")["data"]
    if not builds: print("!! no processed 1.1 build yet"); sys.exit(1)
    call("PATCH", f"/appStoreVersions/{upd['id']}/relationships/build", {"data": {"type": "builds", "id": builds[0]["id"]}}); print(">> attached build", builds[0]["attributes"]["version"])
    for loc in call("GET", f"/appStoreVersions/{upd['id']}/appStoreVersionLocalizations")["data"]:
        call("PATCH", f"/appStoreVersionLocalizations/{loc['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": loc["id"], "attributes": {"whatsNew": WHATS_NEW}}}); print(">> What's New set for", loc["attributes"]["locale"])
    rs = call("POST", "/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}})["data"]
    call("POST", "/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": rs["id"]}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": upd["id"]}}}}})
    call("PATCH", f"/reviewSubmissions/{rs['id']}", {"data": {"type": "reviewSubmissions", "id": rs["id"], "attributes": {"submitted": True}}})
    print(">> 1.1 submitted for review. It goes live automatically once Apple approves it.")
