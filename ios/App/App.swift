import SwiftUI
import WebKit

@main
struct EnglishUkrainianBibleApp: App {
    var body: some Scene {
        WindowGroup {
            WebView()
                .background(Color(red: 0.98, green: 0.97, blue: 0.94))
        }
    }
}

/// Hosts the bundled web app (same UI as the web/Android versions) in a WKWebView,
/// served entirely offline from the app bundle via the custom `app://` scheme.
struct WebView: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let cfg = WKWebViewConfiguration()
        cfg.setURLSchemeHandler(WebAppSchemeHandler(), forURLScheme: "app")
        cfg.allowsInlineMediaPlayback = true

        let webView = WKWebView(frame: .zero, configuration: cfg)
        webView.scrollView.bounces = false
        webView.isOpaque = false
        webView.backgroundColor = UIColor(red: 0.98, green: 0.97, blue: 0.94, alpha: 1)
        if let url = URL(string: "app://local/index.html") {
            webView.load(URLRequest(url: url))
        }
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}
