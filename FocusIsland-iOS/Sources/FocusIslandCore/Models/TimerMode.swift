import Foundation

public enum TimerMode: String, CaseIterable, Codable, Sendable {
    case focus
    case shortBreak
    case longBreak

    public var label: String {
        switch self {
        case .focus: return "Focus"
        case .shortBreak: return "Short"
        case .longBreak: return "Long"
        }
    }

    public var defaultMinutes: Int {
        switch self {
        case .focus: return 25
        case .shortBreak: return 5
        case .longBreak: return 15
        }
    }
}