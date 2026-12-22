import Foundation
import Vision

// Check the rendered WebView instead of treating process launch as readiness.
let screenshot = URL(fileURLWithPath: CommandLine.arguments[1])
let request = VNRecognizeTextRequest()
request.recognitionLevel = .fast
request.recognitionLanguages = ["en-US"]
try VNImageRequestHandler(url: screenshot).perform([request])
let text = (request.results ?? []).compactMap {
    $0.topCandidates(1).first?.string
}.joined(separator: " ").lowercased()
exit(text.contains("welcome to your desktop template") ? 0 : 1)
