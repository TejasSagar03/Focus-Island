import Foundation

public struct AmbientMixerState: Codable, Equatable, Sendable {
    public var volumes: [SoundType: Double] = [
        .rain: 0.0,
        .brown: 0.0,
        .cafe: 0.0,
        .gamma: 0.0
    ]
    public var isMuted: Bool = false
    public var syncAudioWithTimer: Bool = false

    public init() {}

    public mutating func toggleChannel(_ sound: SoundType) {
        isMuted = false
        let current = volumes[sound] ?? 0.0
        volumes[sound] = current > 0 ? 0.0 : 0.55
    }

    public mutating func muteAll() {
        for sound in SoundType.allCases {
            volumes[sound] = 0.0
        }
    }

    public func effectiveVolume(for sound: SoundType, isTimerRunning: Bool) -> Double {
        if isMuted { return 0.0 }
        if syncAudioWithTimer && !isTimerRunning { return 0.0 }
        return volumes[sound] ?? 0.0
    }
}