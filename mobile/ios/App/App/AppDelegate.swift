import UIKit
import Capacitor
import MultipeerConnectivity

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Override point for customization after application launch.
        return true
    }

    func applicationWillResignActive(_ application: UIApplication) {
        // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
        // Use this method to pause ongoing tasks, disable timers, and invalidate graphics rendering callbacks. Games should use this method to pause the game.
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
        // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        // Called as part of the transition from the background to the active state; here you can undo many of the changes made on entering the background.
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        // Restart any tasks that were paused (or not yet started) while the application was inactive. If the application was previously in the background, optionally refresh the user interface.
    }

    func applicationWillTerminate(_ application: UIApplication) {
        // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
    }

    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Default Configuration",
                                          sessionRole: connectingSceneSession.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
}

/// The game's screen: no status bar, and swipes from the screen edges go to the game first (a second swipe
/// still reaches iOS), so a thumb on the d-pad doesn't fling the app closed mid-fight.
/// (Capacitor already decides prefersHomeIndicatorAutoHidden and doesn't allow overriding it.)
class GameViewController: CAPBridgeViewController {
    override var prefersStatusBarHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
    // the game's own native helper: two-phone battles over Apple's nearby link
    override func capacitorDidLoad() { bridge?.registerPluginInstance(NearbyPlugin()) }
}

/// Two-phone battles (Multiplayer → Nearby phone). One phone hosts a room ("OR3 KQXB"), the other finds it and joins.
/// Apple's MultipeerConnectivity links them directly over Bluetooth / peer-to-peer Wi-Fi: no internet, no accounts.
/// The game sends small text messages: every frame's buttons unreliably (each repeats the last few frames, so a lost
/// one costs nothing) and match set-up reliably. JavaScript side: src/net.js.
@objc(NearbyPlugin)
public class NearbyPlugin: CAPPlugin, CAPBridgedPlugin, MCSessionDelegate, MCNearbyServiceAdvertiserDelegate, MCNearbyServiceBrowserDelegate {
    public let identifier = "NearbyPlugin"
    public let jsName = "Nearby"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "host", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "browse", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "join", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "send", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise)
    ]
    private let serviceType = "or3-versus"   // must match NSBonjourServices in Info.plist (_or3-versus._tcp / _udp)
    private var me: MCPeerID?
    private var session: MCSession?
    private var advertiser: MCNearbyServiceAdvertiser?
    private var browser: MCNearbyServiceBrowser?
    private var found: [String: MCPeerID] = [:]

    private func key(_ p: MCPeerID) -> String { return "\(p.displayName)#\(p.hash)" }
    private func fresh(_ name: String) {
        stopAll()
        let p = MCPeerID(displayName: String(name.prefix(40)))
        let s = MCSession(peer: p, securityIdentity: nil, encryptionPreference: .none)
        s.delegate = self
        me = p; session = s
    }
    private func stopAll() {
        advertiser?.stopAdvertisingPeer(); advertiser?.delegate = nil; advertiser = nil
        browser?.stopBrowsingForPeers(); browser?.delegate = nil; browser = nil
        session?.disconnect(); session?.delegate = nil; session = nil
        found.removeAll()
    }

    @objc func host(_ call: CAPPluginCall) {
        let name = call.getString("name") ?? "Organelle Rangers"
        DispatchQueue.main.async {
            self.fresh(name)
            guard let me = self.me else { call.reject("could not start"); return }
            let a = MCNearbyServiceAdvertiser(peer: me, discoveryInfo: nil, serviceType: self.serviceType)
            a.delegate = self; a.startAdvertisingPeer(); self.advertiser = a
            call.resolve()
        }
    }
    @objc func browse(_ call: CAPPluginCall) {
        let name = call.getString("name") ?? "Organelle Rangers"
        DispatchQueue.main.async {
            self.fresh(name)
            guard let me = self.me else { call.reject("could not start"); return }
            let b = MCNearbyServiceBrowser(peer: me, serviceType: self.serviceType)
            b.delegate = self; b.startBrowsingForPeers(); self.browser = b
            call.resolve()
        }
    }
    @objc func join(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ""
        DispatchQueue.main.async {
            guard let peer = self.found[id], let b = self.browser, let s = self.session else { call.reject("That game isn't there any more."); return }
            b.invitePeer(peer, to: s, withContext: nil, timeout: 20)
            call.resolve()
        }
    }
    @objc func send(_ call: CAPPluginCall) {
        guard let msg = call.getString("msg"), let data = msg.data(using: .utf8), let s = session, !s.connectedPeers.isEmpty else { call.resolve(); return }
        do { try s.send(data, toPeers: s.connectedPeers, with: (call.getBool("reliable") ?? false) ? .reliable : .unreliable); call.resolve() }
        catch { call.reject(error.localizedDescription) }
    }
    @objc func stop(_ call: CAPPluginCall) {
        DispatchQueue.main.async { self.stopAll(); call.resolve() }
    }

    // hosting: let the first phone in, then stop advertising (one opponent per room)
    public func advertiser(_ advertiser: MCNearbyServiceAdvertiser, didReceiveInvitationFromPeer peerID: MCPeerID, withContext context: Data?, invitationHandler: @escaping (Bool, MCSession?) -> Void) {
        DispatchQueue.main.async {
            guard let s = self.session, s.connectedPeers.isEmpty else { invitationHandler(false, nil); return }
            invitationHandler(true, s)
        }
    }
    public func advertiser(_ advertiser: MCNearbyServiceAdvertiser, didNotStartAdvertisingPeer error: Error) {
        notifyListeners("state", data: ["state": "error", "name": error.localizedDescription])
    }
    // joining: the rooms nearby
    public func browser(_ browser: MCNearbyServiceBrowser, foundPeer peerID: MCPeerID, withDiscoveryInfo info: [String: String]?) {
        let id = key(peerID)
        DispatchQueue.main.async { self.found[id] = peerID }
        notifyListeners("peerFound", data: ["id": id, "name": peerID.displayName])
    }
    public func browser(_ browser: MCNearbyServiceBrowser, lostPeer peerID: MCPeerID) {
        let id = key(peerID)
        DispatchQueue.main.async { self.found.removeValue(forKey: id) }
        notifyListeners("peerLost", data: ["id": id])
    }
    public func browser(_ browser: MCNearbyServiceBrowser, didNotStartBrowsingForPeers error: Error) {
        notifyListeners("state", data: ["state": "error", "name": error.localizedDescription])
    }
    // the link itself
    public func session(_ session: MCSession, peer peerID: MCPeerID, didChange state: MCSessionState) {
        let st: String
        switch state {
        case .connected: st = "connected"
        case .connecting: st = "connecting"
        default: st = "notConnected"
        }
        if state == .connected { DispatchQueue.main.async { self.advertiser?.stopAdvertisingPeer(); self.browser?.stopBrowsingForPeers() } }
        notifyListeners("state", data: ["state": st, "name": peerID.displayName])
    }
    public func session(_ session: MCSession, didReceive data: Data, fromPeer peerID: MCPeerID) {
        if let s = String(data: data, encoding: .utf8) { notifyListeners("data", data: ["msg": s]) }
    }
    public func session(_ session: MCSession, didReceive stream: InputStream, withName streamName: String, fromPeer peerID: MCPeerID) {}
    public func session(_ session: MCSession, didStartReceivingResourceWithName resourceName: String, fromPeer peerID: MCPeerID, with progress: Progress) {}
    public func session(_ session: MCSession, didFinishReceivingResourceWithName resourceName: String, fromPeer peerID: MCPeerID, at localURL: URL?, withError error: Error?) {}
}
