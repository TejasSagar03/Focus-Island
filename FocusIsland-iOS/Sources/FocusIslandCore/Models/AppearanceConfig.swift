import Foundation

public enum ThemePolarity: String, CaseIterable, Codable, Sendable {
    case paper
    case oled
}

public enum ClockFace: String, CaseIterable, Codable, Sendable {
    case dial
    case nothing
    case swiss

    public func next() -> ClockFace {
        let all = Self.allCases
        guard let idx = all.firstIndex(of: self) else { return .dial }
        return all[(idx + 1) % all.count]
    }
}

public enum BackdropStyle: String, CaseIterable, Codable, Sendable {
    case silk
    case aurora
    case topo

    public func next() -> BackdropStyle {
        let all = Self.allCases
        guard let idx = all.firstIndex(of: self) else { return .silk }
        return all[(idx + 1) % all.count]
    }
}

public enum SoundType: String, CaseIterable, Codable, Sendable {
    case rain
    case brown
    case cafe
    case gamma

    public var label: String {
        switch self {
        case .rain: return "Rain"
        case .brown: return "Brown"
        case .cafe: return "Cafe"
        case .gamma: return "40Hz"
        }
    }
}