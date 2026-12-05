import Foundation

public enum SessionCategory: String, CaseIterable, Codable, Sendable {
    case deepWork = "DEEP WORK"
    case swift = "SWIFT"
    case coding = "CODING"
    case study = "STUDY"

    public func next() -> SessionCategory {
        let all = Self.allCases
        guard let idx = all.firstIndex(of: self) else { return .deepWork }
        return all[(idx + 1) % all.count]
    }
}