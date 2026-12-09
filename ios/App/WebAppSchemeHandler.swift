import WebKit
import Foundation

/// Serves the bundled web app (folder reference "web" inside the app bundle) over the
/// custom `app://` scheme, so every fetch — HTML, JS, the sql.js WASM, and the .db module
/// files — resolves locally and the app works fully offline.
final class WebAppSchemeHandler: NSObject, WKURLSchemeHandler {

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else {
            task.didFailWithError(NSError(domain: "app", code: 400)); return
        }
        var path = url.path                     // query string (e.g. ?v=2) is already excluded
        if path.isEmpty || path == "/" { path = "/index.html" }
        let rel = String(path.drop(while: { $0 == "/" }))

        guard let base = Bundle.main.resourceURL?.appendingPathComponent("web") else {
            fail(task, url); return
        }
        let fileURL = base.appendingPathComponent(rel)
        guard let data = try? Data(contentsOf: fileURL) else {
            fail(task, url); return
        }

        let mime = Self.mimeType(forExtension: (rel as NSString).pathExtension)
        let headers = [
            "Content-Type": mime,
            "Content-Length": String(data.count),
            "Cache-Control": "no-cache",
            "Access-Control-Allow-Origin": "*"
        ]
        let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers)!
        task.didReceive(response)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}

    private func fail(_ task: WKURLSchemeTask, _ url: URL) {
        let response = HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: nil)!
        task.didReceive(response)
        task.didFinish()
    }

    static func mimeType(forExtension ext: String) -> String {
        switch ext.lowercased() {
        case "html": return "text/html; charset=utf-8"
        case "js":   return "text/javascript; charset=utf-8"
        case "css":  return "text/css; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "webmanifest": return "application/manifest+json"
        case "wasm": return "application/wasm"
        case "db":   return "application/octet-stream"
        case "png":  return "image/png"
        case "svg":  return "image/svg+xml"
        default:      return "application/octet-stream"
        }
    }
}
