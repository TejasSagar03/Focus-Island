import SwiftUI
import FocusIslandCore

public struct DynamicIslandHeader: View {
    public let engine: ChronographEngine
    @State private var isExpanded = false

    public init(engine: ChronographEngine) {
        self.engine = engine
    }

    public var body: some View {
        let ledCount = Int((engine.progressRatio * 5.0).rounded())

        VStack(spacing: 14) {
            HStack(spacing: 12) {
                // 5 LED Progress Dots
                HStack(spacing: 4) {
                    ForEach(0..<5, id: \.self) { idx in
                        let lit = (engine.isRunning && idx <= ledCount) || (idx == 0 && !engine.isRunning)
                        Circle()
                            .fill(lit ? FocusPalette.signalRed : Color.white.opacity(0.2))
                            .frame(width: 6, height: 6)
                    }
                }

                Text(engine.formattedTime)
                    .font(.system(size: 13, weight: .bold, design: .monospaced))
                    .foregroundStyle(.white)

                Text(engine.currentObjectiveTitle)
                    .font(.system(size: 14, design: .serif))
                    .italic()
                    .foregroundStyle(.white.opacity(0.9))
                    .lineLimit(1)

                Spacer(minLength: 4)

                Button {
                    engine.toggleRunning()
                } label: {
                    Text(engine.isRunning ? "Pause" : "Start")
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundStyle(.white)
                        .padding(.horizontal, 12)
                        .padding(.vertical, 5)
                        .background(FocusPalette.signalRed, in: Capsule())
                }
            }

            if isExpanded {
                Divider().background(Color.white.opacity(0.12))

                HStack(spacing: 10) {
                    TelemetryTile(label: "TODAY", value: "\(engine.todayMinutes)/\(engine.dailyGoalMin)m", highlight: false)
                    TelemetryTile(label: "CYCLES", value: String(format: "%02d", engine.completedCycles), highlight: true)
                    TelemetryTile(label: "TRACK", value: engine.sessionTag.rawValue, highlight: false)
                }
            }
        }
        .padding(.horizontal, 16)
        .padding(.vertical, isExpanded ? 16 : 9)
        .background(FocusPalette.islandPill, in: RoundedRectangle(cornerRadius: isExpanded ? 26 : 999, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: isExpanded ? 26 : 999, style: .continuous)
                .stroke(Color.white.opacity(0.14), lineWidth: 1)
        )
        .shadow(color: .black.opacity(0.3), radius: 16, y: 8)
        .onTapGesture {
            withAnimation(.spring(response: 0.32, dampingFraction: 0.82)) {
                isExpanded.toggle()
            }
        }
    }
}

private struct TelemetryTile: View {
    let label: String
    let value: String
    let highlight: Bool

    var body: some View {
        VStack(spacing: 3) {
            Text(label)
                .font(.system(size: 9, weight: .medium, design: .monospaced))
                .foregroundStyle(.white.opacity(0.45))
            Text(value)
                .font(.system(size: 13, weight: .bold))
                .foregroundStyle(highlight ? FocusPalette.signalRed : .white)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 8)
        .background(Color.white.opacity(0.05), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }
}