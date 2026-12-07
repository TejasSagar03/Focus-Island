import Foundation
import FocusIslandCore

#if os(iOS) && canImport(ActivityKit)
import ActivityKit

@MainActor
public final class LiveActivityManager {
    public static let shared = LiveActivityManager()
    private var currentActivity: Activity<FocusActivityAttributes>?

    private init() {}

    public func sync(with engine: ChronographEngine) {
        if engine.isRunning {
            startOrUpdate(engine: engine)
        } else if engine.secondsLeft < engine.totalModeSeconds && engine.secondsLeft > 0 {
            updatePaused(engine: engine)
        } else {
            endAll()
        }
    }

    private func startOrUpdate(engine: ChronographEngine) {
        let endDate = Date().addingTimeInterval(TimeInterval(engine.secondsLeft))
        let state = FocusActivityAttributes.ContentState(
            taskTitle: engine.currentObjectiveTitle,
            modeLabel: engine.mode.label,
            endDate: endDate,
            pausedSecondsLeft: engine.secondsLeft,
            isRunning: true,
            progressRatio: engine.progressRatio
        )

        if let activity = currentActivity {
            Task { @MainActor in
                await activity.update(ActivityContent(state: state, staleDate: endDate))
            }
            return
        }

        guard ActivityAuthorizationInfo().areActivitiesEnabled else { return }

        let attributes = FocusActivityAttributes(sessionCategory: engine.sessionTag.rawValue)
        do {
            currentActivity = try Activity.request(
                attributes: attributes,
                content: ActivityContent(state: state, staleDate: endDate),
                pushType: nil
            )
        } catch {
            print("Failed to start FocusIsland Live Activity: \(error)")
        }
    }

    private func updatePaused(engine: ChronographEngine) {
        guard let activity = currentActivity else { return }
        let state = FocusActivityAttributes.ContentState(
            taskTitle: engine.currentObjectiveTitle,
            modeLabel: engine.mode.label,
            endDate: Date(),
            pausedSecondsLeft: engine.secondsLeft,
            isRunning: false,
            progressRatio: engine.progressRatio
        )

        Task { @MainActor in
            await activity.update(ActivityContent(state: state, staleDate: nil))
        }
    }

    public func endAll() {
        let activities = Activity<FocusActivityAttributes>.activities
        currentActivity = nil

        for activity in activities {
            Task { @MainActor in
                await activity.end(nil, dismissalPolicy: .immediate)
            }
        }
    }
}
#endif