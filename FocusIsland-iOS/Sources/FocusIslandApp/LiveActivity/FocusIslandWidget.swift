import SwiftUI
import FocusIslandCore

#if os(iOS) && canImport(ActivityKit) && canImport(WidgetKit)
import ActivityKit
import WidgetKit

public struct FocusIslandLiveActivity: Widget {
    public init() {}

    public var body: some WidgetConfiguration {
        ActivityConfiguration(for: FocusActivityAttributes.self) { context in
            // Lock Screen / StandBy Live Activity Banner
            HStack(spacing: 14) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(context.attributes.sessionCategory)
                        .font(.system(size: 10, weight: .bold, design: .monospaced))
                        .foregroundStyle(FocusPalette.signalRed)

                    Text(context.state.taskTitle)
                        .font(.system(size: 15, weight: .semibold))
                        .foregroundStyle(.white)
                        .lineLimit(1)
                }

                Spacer()

                if context.state.isRunning {
                    Text(timerInterval: Date.now...context.state.endDate, countsDown: true)
                        .font(.system(size: 24, weight: .bold, design: .monospaced))
                        .foregroundStyle(.white)
                        .multilineTextAlignment(.trailing)
                } else {
                    Text(formatSeconds(context.state.pausedSecondsLeft))
                        .font(.system(size: 24, weight: .bold, design: .monospaced))
                        .foregroundStyle(.white.opacity(0.6))
                }
            }
            .padding(16)
            .activityBackgroundTint(FocusPalette.islandPill)
            .activitySystemActionForegroundColor(.white)

        } dynamicIsland: { context in
            DynamicIsland {
                // Expanded View (Long-press on Dynamic Island)
                DynamicIslandExpandedRegion(.leading) {
                    Label(context.attributes.sessionCategory, systemImage: "flame.fill")
                        .font(.system(size: 11, weight: .bold, design: .monospaced))
                        .foregroundStyle(FocusPalette.signalRed)
                }

                DynamicIslandExpandedRegion(.trailing) {
                    if context.state.isRunning {
                        Text(timerInterval: Date.now...context.state.endDate, countsDown: true)
                            .font(.system(size: 16, weight: .bold, design: .monospaced))
                            .foregroundStyle(.white)
                    } else {
                        Text(formatSeconds(context.state.pausedSecondsLeft))
                            .font(.system(size: 16, weight: .bold, design: .monospaced))
                            .foregroundStyle(.white.opacity(0.65))
                    }
                }

                DynamicIslandExpandedRegion(.bottom) {
                    VStack(alignment: .leading, spacing: 8) {
                        Text(context.state.taskTitle)
                            .font(.system(size: 14, design: .serif))
                            .italic()
                            .foregroundStyle(.white)
                            .lineLimit(1)

                        ProgressView(value: context.state.progressRatio)
                            .tint(FocusPalette.signalRed)
                    }
                    .padding(.top, 4)
                }
            } compactLeading: {
                // Left side of hardware pill: Signal Red status dot + category
                HStack(spacing: 4) {
                    Circle()
                        .fill(FocusPalette.signalRed)
                        .frame(width: 7, height: 7)
                    Text(context.state.modeLabel.prefix(3).uppercased())
                        .font(.system(size: 11, weight: .bold, design: .monospaced))
                        .foregroundStyle(.white)
                }
            } compactTrailing: {
                // Right side of hardware pill: Live countdown
                if context.state.isRunning {
                    Text(timerInterval: Date.now...context.state.endDate, countsDown: true)
                        .font(.system(size: 12, weight: .bold, design: .monospaced))
                        .foregroundStyle(FocusPalette.signalRed)
                        .frame(width: 44)
                } else {
                    Text("PAUSE")
                        .font(.system(size: 10, weight: .bold, design: .monospaced))
                        .foregroundStyle(.white.opacity(0.6))
                }
            } minimal: {
                // Minimal circular cutout when another app uses Dynamic Island
                Circle()
                    .fill(FocusPalette.signalRed)
                    .frame(width: 10, height: 10)
            }
            .keylineTint(FocusPalette.signalRed)
        }
    }

    private func formatSeconds(_ total: Int) -> String {
        let mins = max(0, total) / 60
        let secs = max(0, total) % 60
        return String(format: "%02d:%02d", mins, secs)
    }
}
#endif