import Foundation

#if os(iOS) && canImport(ActivityKit)
import ActivityKit

public struct FocusActivityAttributes: ActivityAttributes, Sendable {
    public struct ContentState: Codable, Hashable, Sendable {
        public var taskTitle: String
        public var modeLabel: String
        public var endDate: Date
        public var pausedSecondsLeft: Int
        public var isRunning: Bool
        public var progressRatio: Double

        public init(
            taskTitle: String,
            modeLabel: String,
            endDate: Date,
            pausedSecondsLeft: Int,
            isRunning: Bool,
            progressRatio: Double
        ) {
            self.taskTitle = taskTitle
            self.modeLabel = modeLabel
            self.endDate = endDate
            self.pausedSecondsLeft = pausedSecondsLeft
            self.isRunning = isRunning
            self.progressRatio = progressRatio
        }
    }

    public var sessionCategory: String

    public init(sessionCategory: String) {
        self.sessionCategory = sessionCategory
    }
}
#endif