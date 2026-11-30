"""Upload store/screenshots/*.png to the App Store version page through the App Store Connect API.
iphone-*.png -> the 6.9-inch iPhone set, ipad-*.png -> the 13-inch iPad set, in file-name order.
Existing screenshots in those sets are replaced. Needs ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, APP_ID."""
import glob, hashlib, json, os, sys, time, urllib.request, urllib.error
import jwt  # PyJWT

API = "https://api.appstoreconnect.apple.com/v1"
KEY_ID, ISSUER, KEY, APP_ID = os.environ["ASC_KEY_ID"], os.environ["ASC_ISSUER_ID"], os.environ["ASC_KEY_P8"], os.environ["APP_ID"]
SETS = {"iphone": os.environ.get("IPHONE_TYPE", "APP_IPHONE_67"), "ipad": os.environ.get("IPAD_TYPE", "APP_IPAD_PRO_3GEN_129")}

def token():
    now = int(time.time())
    return jwt.encode({"iss": ISSUER, "iat": now, "exp": now + 1000, "aud": "appstoreconnect-v1"}, KEY, algorithm="ES256", headers={"kid": KEY_ID, "typ": "JWT"})

def call(method, path, body=None):
    url = path if path.startswith("http") else API + path
    req = urllib.request.Request(url, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Authorization": "Bearer " + token(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as r:
            t = r.read(); return json.loads(t) if t else {}
    except urllib.error.HTTPError as e:
        print(f"!! {method} {path} -> {e.code}: {e.read().decode()[:1500]}"); raise

ver = [v for v in call("GET", f"/apps/{APP_ID}/appStoreVersions?filter[platform]=IOS&limit=5")["data"]
       if v["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED")][0]
print("version", ver["attributes"]["versionString"], ver["attributes"]["appStoreState"])
loc = [l for l in call("GET", f"/appStoreVersions/{ver['id']}/appStoreVersionLocalizations")["data"] if l["attributes"]["locale"] == "en-US"][0]
existing = {s["attributes"]["screenshotDisplayType"]: s for s in call("GET", f"/appStoreVersionLocalizations/{loc['id']}/appScreenshotSets")["data"]}

for prefix, dtype in SETS.items():
    files = sorted(glob.glob(f"store/screenshots/{prefix}-*.png"))
    if not files: continue
    s = existing.get(dtype) or call("POST", "/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": dtype},
        "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": loc["id"]}}}}})["data"]
    for old in call("GET", f"/appScreenshotSets/{s['id']}/appScreenshots")["data"]:
        call("DELETE", f"/appScreenshots/{old['id']}")
    for f in files:
        data = open(f, "rb").read()
        shot = call("POST", "/appScreenshots", {"data": {"type": "appScreenshots", "attributes": {"fileName": os.path.basename(f), "fileSize": len(data)},
            "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": s["id"]}}}}})["data"]
        for op in shot["attributes"]["uploadOperations"]:
            part = data[op["offset"]: op["offset"] + op["length"]]
            req = urllib.request.Request(op["url"], method=op["method"], data=part, headers={h["name"]: h["value"] for h in op["requestHeaders"]})
            urllib.request.urlopen(req).read()
        call("PATCH", f"/appScreenshots/{shot['id']}", {"data": {"type": "appScreenshots", "id": shot["id"], "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}})
        print("uploaded", dtype, os.path.basename(f))
# let Apple finish processing, then report
time.sleep(20)
for prefix, dtype in SETS.items():
    for s in call("GET", f"/appStoreVersionLocalizations/{loc['id']}/appScreenshotSets")["data"]:
        if s["attributes"]["screenshotDisplayType"] == dtype:
            st = [x["attributes"]["assetDeliveryState"]["state"] for x in call("GET", f"/appScreenshotSets/{s['id']}/appScreenshots")["data"]]
            print(dtype, st)
