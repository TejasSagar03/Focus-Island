import Foundation
import FocusIslandCore

#if os(iOS) && canImport(ActivityKit)
import ActivityKit

@MainActor
public final class LiveActivityManager {
    public static let shared = LiveActivityManager()
    private var currentActivityID: String?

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

        if let activityID = currentActivityID {
            Task {
                await Self.updateActivity(id: activityID, state: state, staleDate: endDate)
            }
            return
        }

        guard ActivityAuthorizationInfo().areActivitiesEnabled else { return }

        let attributes = FocusActivityAttributes(sessionCategory: engine.sessionTag.rawValue)
        do {
            let activity = try Activity.request(
                attributes: attributes,
                content: ActivityContent(state: state, staleDate: endDate),
                pushType: nil
            )
            currentActivityID = activity.id
        } catch {
            print("Failed to start FocusIsland Live Activity: \(error)")
        }
    }

    private func updatePaused(engine: ChronographEngine) {
        guard let activityID = currentActivityID else { return }
        let state = FocusActivityAttributes.ContentState(
            taskTitle: engine.currentObjectiveTitle,
            modeLabel: engine.mode.label,
            endDate: Date(),
            pausedSecondsLeft: engine.secondsLeft,
            isRunning: false,
            progressRatio: engine.progressRatio
        )

        Task {
            await Self.updateActivity(id: activityID, state: state, staleDate: nil)
        }
    }

    public func endAll() {
        currentActivityID = nil
        Task {
            await Self.endAllActivities()
        }
    }

    nonisolated private static func updateActivity(
        id: String,
        state: FocusActivityAttributes.ContentState,
        staleDate: Date?
    ) async {
        guard let activity = Activity<FocusActivityAttributes>.activities.first(where: { $0.id == id }) else {
            return
        }
        await activity.update(ActivityContent(state: state, staleDate: staleDate))
    }

    nonisolated private static func endAllActivities() async {
        for activity in Activity<FocusActivityAttributes>.activities {
            await activity.end(nil, dismissalPolicy: .immediate)
        }
    }
}
#endif