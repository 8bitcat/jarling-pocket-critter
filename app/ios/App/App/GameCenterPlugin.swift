import Foundation
import Capacitor
import GameKit

// Game Center för Kitebell Tower (1.1): tyst inloggning, poäng till topplistor, prestationer och Game Centers egen vy.
// js/gamecenter.js anropar det som window.Capacitor.Plugins.GameCenter. Inloggningsrutan visas aldrig av spelet:
// är spelaren inte inloggad svarar logga() { inne: false } och spelet fortsätter som vanligt.
@objc(GameCenterPlugin)
public class GameCenterPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "GameCenterPlugin"
    public let jsName = "GameCenter"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "logga", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "poang", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "prestation", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "visa", returnType: CAPPluginReturnPromise),
    ]
    private var svarat = false

    @objc func logga(_ call: CAPPluginCall) {
        if GKLocalPlayer.local.isAuthenticated { call.resolve(["inne": true]); return }
        svarat = false
        DispatchQueue.main.async {
            GKLocalPlayer.local.authenticateHandler = { [weak self] _, _ in
                // vyn som Apple ger (om spelaren inte är inloggad) visas inte: inloggningen ska vara tyst
                guard let self = self, !self.svarat else { return }
                self.svarat = true
                call.resolve(["inne": GKLocalPlayer.local.isAuthenticated])
            }
        }
        // svarar Game Center inte alls fortsätter spelet ändå
        DispatchQueue.main.asyncAfter(deadline: .now() + 8) { [weak self] in
            guard let self = self, !self.svarat else { return }
            self.svarat = true
            call.resolve(["inne": GKLocalPlayer.local.isAuthenticated])
        }
    }

    @objc func poang(_ call: CAPPluginCall) {
        guard GKLocalPlayer.local.isAuthenticated, let id = call.getString("id") else { call.resolve(["ok": false]); return }
        let varde = call.getInt("varde") ?? 0
        GKLeaderboard.submitScore(varde, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [id]) { fel in
            call.resolve(["ok": fel == nil])
        }
    }

    @objc func prestation(_ call: CAPPluginCall) {
        guard GKLocalPlayer.local.isAuthenticated, let id = call.getString("id") else { call.resolve(["ok": false]); return }
        let a = GKAchievement(identifier: id)
        a.percentComplete = 100
        a.showsCompletionBanner = true
        GKAchievement.report([a]) { fel in call.resolve(["ok": fel == nil]) }
    }

    @objc func visa(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if GKLocalPlayer.local.isAuthenticated {
                GKAccessPoint.shared.trigger(state: .dashboard) {}
                call.resolve(["ok": true])
            } else {
                // inte inloggad: Inställningar → Game Center är vägen in (spelet visar ingen egen inloggning)
                if let url = URL(string: "gamecenter:") { UIApplication.shared.open(url) }
                call.resolve(["ok": false])
            }
        }
    }
}
