import UIKit
import Capacitor
import WebKit

private final class GearImpact: NSObject, WKScriptMessageHandler {
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.body as? String == "equip" else { return }
        UIImpactFeedbackGenerator(style: .soft).impactOccurred(intensity: 0.5)
    }
}

private final class IconPicker: NSObject, WKScriptMessageHandlerWithReply {
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame, let name = message.body as? String else {
            replyHandler(nil, "Invalid request")
            return
        }
        let app = UIApplication.shared
        if name == "current" {
            replyHandler(app.alternateIconName ?? "Classic", nil)
            return
        }
        guard app.supportsAlternateIcons,
              ["Classic", "Dusk", "Night", "Day", "Autumn", "Winter", "Aurora", "Rain", "Sunset"].contains(name) else {
            replyHandler(nil, "Icon unavailable")
            return
        }
        app.setAlternateIconName(name == "Classic" ? nil : name) { error in
            DispatchQueue.main.async {
                replyHandler(error == nil ? name : nil, error?.localizedDescription)
            }
        }
    }
}

private final class ArcanaController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        webView?.configuration.userContentController.addScriptMessageHandler(IconPicker(), contentWorld: .page, name: "arcanaIcon")
        webView?.configuration.userContentController.add(GearImpact(), name: "gearImpact")
    }
}

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.backgroundColor = UIColor(red: 25.0/255, green: 25.0/255, blue: 28.0/255, alpha: 1)
        window?.rootViewController = ArcanaController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}
