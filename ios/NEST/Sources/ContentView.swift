import SwiftUI
import UIKit
import WebKit

struct ContentView: View {
    var body: some View {
        NESTWebView()
            .ignoresSafeArea(edges: [.bottom])
            .background(Color(red: 0.965, green: 0.953, blue: 0.933))
    }
}

struct NESTWebView: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()

        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.navigationDelegate = context.coordinator
        webView.isOpaque = false
        webView.backgroundColor = UIColor(red: 0.965, green: 0.953, blue: 0.933, alpha: 1)
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.allowsBackForwardNavigationGestures = true

        if let webRoot = Bundle.main.resourceURL?.appendingPathComponent("Web", isDirectory: true) {
            let indexURL = webRoot.appendingPathComponent("index.html")
            if FileManager.default.fileExists(atPath: indexURL.path) {
                webView.loadFileURL(indexURL, allowingReadAccessTo: webRoot)
            } else {
                webView.loadHTMLString(Self.unavailableHTML, baseURL: nil)
            }
        } else {
            webView.loadHTMLString(Self.unavailableHTML, baseURL: nil)
        }
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    func makeCoordinator() -> Coordinator {
        Coordinator()
    }

    final class Coordinator: NSObject, WKNavigationDelegate {
        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = navigationAction.request.url else {
                decisionHandler(.cancel)
                return
            }

            if url.isFileURL {
                decisionHandler(.allow)
                return
            }

            if ["https", "http"].contains(url.scheme?.lowercased() ?? "") {
                UIApplication.shared.open(url)
            }
            decisionHandler(.cancel)
        }
    }

    private static let unavailableHTML = """
    <!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1">
    <body style="font:16px -apple-system;padding:32px;color:#4a3f38;background:#f6f3ee">
    <h2>NEST could not load</h2><p>The bundled NEST files are missing. Please reinstall a complete build.</p>
    </body></html>
    """
}
