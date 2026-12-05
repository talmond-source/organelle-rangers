"""App Store releases.  python3 release.py status
Prints the app's App Store versions (and their review state) and its latest builds."""
import sys, json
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
for b in call("GET", f"/builds?filter[app]={APP_ID}&sort=-uploadedDate&limit=4&include=preReleaseVersion,buildBetaDetail")["data"]:
    try:
        bd = call("GET", f"/builds/{b['id']}/buildBetaDetail")["data"]["attributes"]; grp = [g["attributes"].get("name") for g in call("GET", f"/builds/{b['id']}/betaGroups")["data"]]
        print("   testflight", b["attributes"]["version"], "internal:", bd.get("internalBuildState"), "external:", bd.get("externalBuildState"), "groups:", grp, "encryption:", b["attributes"].get("usesNonExemptEncryption"))
    except Exception as e: print("   testflight lookup failed", e)
    a = b["attributes"]; print("BUILD", a["version"], a["processingState"], a.get("uploadedDate"), b["relationships"]["preReleaseVersion"]["data"]["id"] if b["relationships"].get("preReleaseVersion", {}).get("data") else "")
try:
    subs = call("GET", f"/reviewSubmissions?filter[app]={APP_ID}&limit=5")["data"]
    for s in subs: print("REVIEW SUBMISSION", s["id"], s["attributes"].get("state"), s["attributes"].get("submittedDate"))
except Exception as e: print("reviewSubmissions:", e)

# ---------- auto: ship the update once 1.0 is through review ----------
#   1.0 approved (Pending Developer Release) -> release it to the App Store
#   1.0 on the store, no 1.1 yet            -> create 1.1, attach the newest 1.1 build, add What's New, submit for review
#   anything else (still in review, rejected, 1.1 already submitted) -> just report
PREV, UPDATE = "1.0.4", "1.0.5"   # the version on the store now, and the update to send
WHATS_NEW = """• NEW: Multiplayer. Versus with two Bluetooth controllers on one screen (great mirrored to a TV or classroom display), or two iPhones or iPads in the same room, each player on their own device.
• NEW: CRISPR's gRNA Grapple replaces PAM Check: a glowing strand of guide RNA wraps up the opponent.
• Story mode: every biology question has a brand-new, detailed and scientifically accurate illustration, and the cell membrane is now drawn as a single phospholipid bilayer.
• Megaforms in story mode show their science first, then play in slow motion without stopping.
• Redrawn missions: the RNA mission's mRNA strand and ribosome, and Ribosome Rescue's rough ER, ribosomes and protein channels.
• Liquid moves look like liquid: rolling waves for cytoplasmic streaming, a bubbling acid pit for the lysosome.
• Controllers work in story missions, with a key guide beside the action.
• Cleaner character art: every Ranger and portrait is re-cut, with no leftover white edges or background showing under the arms.
• Controllers: mission and bio-scan answers highlight properly, and the DNA mission's base buttons are laid out like the controller.
• Smoother fights on phones, and Mitochondria's helmet no longer flickers out."""
if task in ("auto", "draft"):   # draft: everything but the submission (so the screenshots can be uploaded first)
    by_ver = {v["attributes"]["versionString"]: v for v in vers}
    first, upd = by_ver.get(PREV), by_ver.get(UPDATE)
    s1 = first["attributes"]["appStoreState"] if first else None
    print(PREV, "is", s1, "|", UPDATE, "is", upd["attributes"]["appStoreState"] if upd else None)
    if s1 == "PENDING_DEVELOPER_RELEASE":
        call("POST", "/appStoreVersionReleaseRequests", {"data": {"type": "appStoreVersionReleaseRequests", "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": first["id"]}}}}})
        print(">>", PREV, "was approved: released it to the App Store.", UPDATE, "goes in on the next run, once it is live."); sys.exit(0)
    if s1 != "READY_FOR_SALE": print(">> waiting:", PREV, "has to be live before", UPDATE, "can be submitted."); sys.exit(0)
    if upd and upd["attributes"]["appStoreState"] not in ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED"):
        print(">>", UPDATE, "is already", upd["attributes"]["appStoreState"]); sys.exit(0)
    if not upd:
        upd = call("POST", "/appStoreVersions", {"data": {"type": "appStoreVersions", "attributes": {"platform": "IOS", "versionString": UPDATE, "releaseType": "AFTER_APPROVAL"},
              "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}})["data"]; print(">> created version", UPDATE)
    builds = call("GET", f"/builds?filter[app]={APP_ID}&filter[preReleaseVersion.version]={UPDATE}&filter[processingState]=VALID&sort=-uploadedDate&limit=1")["data"]
    if not builds: print("!! no processed", UPDATE, "build yet"); sys.exit(1)
    call("PATCH", f"/appStoreVersions/{upd['id']}/relationships/build", {"data": {"type": "builds", "id": builds[0]["id"]}}); print(">> attached build", builds[0]["attributes"]["version"])
    for loc in call("GET", f"/appStoreVersions/{upd['id']}/appStoreVersionLocalizations")["data"]:
        call("PATCH", f"/appStoreVersionLocalizations/{loc['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": loc["id"], "attributes": {"whatsNew": WHATS_NEW}}}); print(">> What's New set for", loc["attributes"]["locale"])
    if task == "draft": print(">>", UPDATE, "is ready in App Store Connect but NOT submitted (task draft)."); sys.exit(0)
    rs = call("POST", "/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}})["data"]
    call("POST", "/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": rs["id"]}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": upd["id"]}}}}})
    call("PATCH", f"/reviewSubmissions/{rs['id']}", {"data": {"type": "reviewSubmissions", "id": rs["id"], "attributes": {"submitted": True}}})
    print(">>", UPDATE, "submitted for review. It goes live automatically once Apple approves it.")

# ---------- prep: turn the rejected first version into 1.1 with the newest build and the App Review notes (does NOT submit) ----------
NOTES = """1. Screen recording: attached in the App Review Information attachments (recorded on an iPhone running the latest iOS, starting at the app's first screen right after launch).
2. Purpose and audience: Organelle Rangers is a free educational fighting game for high school biology students, made by a high school science teacher for his classes. Each fighter is a part of the cell (nucleus, ribosome, mitochondria and so on). In Story Mode, students play 15 chapters in which a virus hijacks the cell. Mini-games teach each organelle's real job, and students answer cell-biology questions to unlock special moves. It turns a topic students usually just memorize into something they play, and it gives the teacher a shareable report card of first-try answers.
3. Setup: No account, login or sample files. Open the app, tap to start, and choose Story Mode, Versus, Arcade or Training. Story Mode asks for a first name for the report card, which is stored only on the device. It works with touch controls or a game controller.
4. External services: None. The app runs fully offline, with all art, music and data built in. There are no accounts, analytics, ads, in-app purchases, payments or AI services.
5. Regional differences: None. The app works the same in every region (English only).
6. Regulated industry or third-party material: Not applicable. All artwork, music and code were made for this app; the music uses openly licensed instrument samples."""
if task == "prep":
    UPDATE = "1.0.0"   # the builds carry 1.0.0 (see ios.yml), so the first App Store version stays 1.0
    v = next(x for x in vers if x["attributes"]["appStoreState"] in ("REJECTED", "PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "METADATA_REJECTED"))
    if v["attributes"]["versionString"] != "1.0":
        call("PATCH", f"/appStoreVersions/{v['id']}", {"data": {"type": "appStoreVersions", "id": v["id"], "attributes": {"versionString": "1.0"}}}); print(">> version number", v["attributes"]["versionString"], "-> 1.0")
    r = call("GET", f"/builds?filter[app]={APP_ID}&filter[processingState]=VALID&sort=-uploadedDate&limit=10&include=preReleaseVersion")
    pv = {x["id"]: x["attributes"]["version"] for x in r.get("included", []) if x["type"] == "preReleaseVersions"}
    builds = [x for x in r["data"] if pv.get(((x["relationships"].get("preReleaseVersion") or {}).get("data") or {}).get("id")) == UPDATE]
    print("   1.1 builds:", [x["attributes"]["version"] for x in builds], "| pre-release versions seen:", pv, "| newest:", [(x["attributes"]["version"], (x["relationships"].get("preReleaseVersion") or {}).get("data")) for x in r["data"][:3]])
    if not builds:
        for x in r["data"][:3]:
            try: print("   build", x["attributes"]["version"], "->", call("GET", f"/builds/{x['id']}/preReleaseVersion")["data"]["attributes"]["version"])
            except Exception as e: print("   lookup failed", e)
    call("PATCH", f"/appStoreVersions/{v['id']}/relationships/build", {"data": {"type": "builds", "id": builds[0]["id"]}}); print(">> attached build", builds[0]["attributes"]["version"])
    rd = call("GET", f"/appStoreVersions/{v['id']}/appStoreReviewDetail", ok_codes=(404,)).get("data")
    if rd: call("PATCH", f"/appStoreReviewDetails/{rd['id']}", {"data": {"type": "appStoreReviewDetails", "id": rd["id"], "attributes": {"notes": NOTES}}})
    else: call("POST", "/appStoreReviewDetails", {"data": {"type": "appStoreReviewDetails", "attributes": {"notes": NOTES}, "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": v["id"]}}}}})
    print(">> App Review notes saved. Not submitted: attach the screen recording and resubmit in App Store Connect.")

# ---------- attach: upload store/review/demo.mp4 (the screen recording) to the App Review Information attachments ----------
if task == "attach":
    import hashlib, os, urllib.request
    path = os.path.join(os.path.dirname(__file__), "review", "demo.mp4"); data = open(path, "rb").read()
    v = next(x for x in vers if x["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION", "REJECTED", "DEVELOPER_REJECTED", "METADATA_REJECTED"))
    rd = call("GET", f"/appStoreVersions/{v['id']}/appStoreReviewDetail")["data"]
    for old in call("GET", f"/appStoreReviewDetails/{rd['id']}/appStoreReviewAttachments")["data"]:
        print("   existing attachment:", old["attributes"].get("fileName"), old["attributes"].get("assetDeliveryState"))
    att = call("POST", "/appStoreReviewAttachments", {"data": {"type": "appStoreReviewAttachments", "attributes": {"fileName": "OrganelleRangers-demo.mp4", "fileSize": len(data)},
           "relationships": {"appStoreReviewDetail": {"data": {"type": "appStoreReviewDetails", "id": rd["id"]}}}}})["data"]
    for op in att["attributes"]["uploadOperations"]:
        req = urllib.request.Request(op["url"], method=op["method"], data=data[op["offset"]:op["offset"] + op["length"]], headers={h["name"]: h["value"] for h in op.get("requestHeaders", [])})
        with urllib.request.urlopen(req) as r: print("   uploaded part", op["offset"], r.status)
    call("PATCH", f"/appStoreReviewAttachments/{att['id']}", {"data": {"type": "appStoreReviewAttachments", "id": att["id"], "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}})
    import time
    for _ in range(20):
        st = call("GET", f"/appStoreReviewAttachments/{att['id']}")["data"]["attributes"].get("assetDeliveryState") or {}
        print("   delivery:", st.get("state"), st.get("errors") or "")
        if st.get("state") in ("COMPLETE", "FAILED"): break
        time.sleep(6)
    print(">> screen recording attached to App Review Information")

# ---------- resubmit: send the version back to App Review (after prep + attach) ----------
if task == "resubmit":
    subs = call("GET", f"/reviewSubmissions?filter[app]={APP_ID}&limit=5")["data"]
    open_ = [x for x in subs if x["attributes"].get("state") in ("UNRESOLVED_ISSUES", "READY_FOR_REVIEW")]
    if not open_: print("!! no submission waiting to be resubmitted:", [(x["id"], x["attributes"].get("state")) for x in subs]); sys.exit(1)
    rs = open_[0]; items = call("GET", f"/reviewSubmissions/{rs['id']}/items")["data"]
    print("   submission", rs["id"], rs["attributes"].get("state"), "items:", [(i["id"], i["attributes"].get("state")) for i in items])
    r = call("PATCH", f"/reviewSubmissions/{rs['id']}", {"data": {"type": "reviewSubmissions", "id": rs["id"], "attributes": {"submitted": True}}})
    print(">> resubmitted to App Review:", r["data"]["attributes"].get("state"))

# ---------- where: is the app actually out there? (App Store link, countries, price, age rating) ----------
if task == "where":
    app = call("GET", f"/apps/{APP_ID}")["data"]["attributes"]
    print("APP", app.get("name"), "| bundle", app.get("bundleId"), "| link https://apps.apple.com/app/id" + APP_ID)
    for path in (f"/apps/{APP_ID}/appAvailabilityV2", ):
        try:
            av = call("GET", path, ok_codes=(404,))
            if "data" in av:
                print("AVAILABILITY", json.dumps(av["data"].get("attributes")))
                ta = call("GET", f"/appAvailabilities/{av['data']['id']}/territoryAvailabilities?limit=200&fields[territoryAvailabilities]=available,contentStatuses,releaseDate&include=territory")
                rows = ta["data"]; on = [r for r in rows if r["attributes"].get("available")]
                usa = [r for r in rows if r["relationships"]["territory"]["data"]["id"] == "USA"]
                print("TERRITORIES", len(rows), "available in", len(on), "| USA:", json.dumps(usa[0]["attributes"]) if usa else "not listed")
                from collections import Counter; print("STATUSES", Counter(s for r in rows for s in (r["attributes"].get("contentStatuses") or [])).most_common(8))
            else: print("AVAILABILITY none set:", av.get("error", "")[:300])
        except Exception as e: print("availability lookup failed", e)
    try:
        ps = call("GET", f"/apps/{APP_ID}/appPriceSchedule?include=manualPrices,baseTerritory", ok_codes=(404,))
        print("PRICE", json.dumps(ps.get("data", {}).get("relationships", {}).get("baseTerritory", {}).get("data")), [i["type"] + ":" + i["id"][:60] for i in ps.get("included", [])][:4], ps.get("error", "")[:200])
    except Exception as e: print("price lookup failed", e)
    try:
        t = call("GET", f"/apps/{APP_ID}/availableTerritories?limit=200", ok_codes=(404, 410))
        print("AVAILABLE TERRITORIES (v1)", len(t.get("data", [])), [x["id"] for x in t.get("data", [])][:12], t.get("error", "")[:200])
    except Exception as e: print("v1 territories failed", e)
    import urllib.request
    for c in ("us", "gb", "ca"):
        try:
            r = json.loads(urllib.request.urlopen(f"https://itunes.apple.com/lookup?id={APP_ID}&country={c}&_={__import__('time').time()}").read())
            x = (r.get("results") or [{}])[0]
            print("PUBLIC STORE", c, "results:", r.get("resultCount"), x.get("trackName"), x.get("version"), x.get("price"), x.get("currentVersionReleaseDate"), x.get("trackViewUrl"))
        except Exception as e: print("PUBLIC STORE", c, "lookup failed", e)
    for q in ("organelle+rangers", "organelle"):
        try:
            r = json.loads(urllib.request.urlopen(f"https://itunes.apple.com/search?term={q}&country=us&entity=software&limit=25").read())
            print("PUBLIC SEARCH", q, "->", [x.get("trackName") for x in r.get("results", [])][:10], "| ours found:", any(str(x.get("trackId")) == APP_ID for x in r.get("results", [])))
        except Exception as e: print("search failed", e)
    for v in vers:
        a = v["attributes"]; print("VERSION", a["versionString"], a.get("appStoreState"), "| earliestReleaseDate", a.get("earliestReleaseDate"), "| created", a.get("createdDate"))
