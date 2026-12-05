import SwiftUI

public struct DotMatrixClockView: View {
    public let timeString: String
    public let isRunning: Bool
    public let inkColor: Color

    private static let glyphs: [Character: [String]] = [
        "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
        "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
        "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
        "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
        "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
        "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
        "6": ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
        "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
        "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
        "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
        ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"]
    ]

    public init(timeString: String, isRunning: Bool, inkColor: Color) {
        self.timeString = timeString
        self.isRunning = isRunning
        self.inkColor = inkColor
    }

    public var body: some View {
        let chars = Array(timeString)
        HStack(spacing: 12) {
            ForEach(Array(chars.enumerated()), id: \.offset) { index, char in
                let isAccent = index >= 2 // Colon and seconds in Signal Red
                DotGlyphView(
                    rows: Self.glyphs[char] ?? Self.glyphs["0"]!,
                    isAccent: isAccent,
                    inkColor: inkColor
                )
            }
        }
        .padding(.vertical, 16)
    }
}

private struct DotGlyphView: View {
    let rows: [String]
    let isAccent: Bool
    let inkColor: Color

    var body: some View {
        VStack(spacing: 4) {
            ForEach(0..<rows.count, id: \.self) { r in
                let bits = Array(rows[r])
                HStack(spacing: 4) {
                    ForEach(0..<bits.count, id: \.self) { c in
                        let isOn = bits[c] == "1"
                        Circle()
                            .fill(isOn ? (isAccent ? FocusPalette.signalRed : inkColor) : inkColor.opacity(0.1))
                            .frame(width: 7, height: 7)
                            .shadow(
                                color: (isOn && isAccent) ? FocusPalette.signalRed.opacity(0.75) : .clear,
                                radius: 4
                            )
                    }
                }
            }
        }
    }
}