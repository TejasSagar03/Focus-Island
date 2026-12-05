import Foundation

public struct FocusTask: Identifiable, Codable, Equatable, Sendable {
    public let id: String
    public var title: String
    public var completed: Bool
    public var estimatePomos: Int
    public var completedPomos: Int
    public var tag: SessionCategory

    public init(
        id: String = UUID().uuidString,
        title: String,
        completed: Bool = false,
        estimatePomos: Int = 1,
        completedPomos: Int = 0,
        tag: SessionCategory = .deepWork
    ) {
        self.id = id
        self.title = title
        self.completed = completed
        self.estimatePomos = max(1, estimatePomos)
        self.completedPomos = max(0, completedPomos)
        self.tag = tag
    }

    public static let starterTasks: [FocusTask] = [
        FocusTask(
            id: "1",
            title: "Build Focus Island UI",
            estimatePomos: 2,
            completedPomos: 1,
            tag: .deepWork
        ),
        FocusTask(
            id: "2",
            title: "Review TypeScript & React Hooks",
            estimatePomos: 2,
            completedPomos: 0,
            tag: .coding
        ),
        FocusTask(
            id: "3",
            title: "SwiftUI ActivityKit Widget Prototype",
            estimatePomos: 3,
            completedPomos: 0,
            tag: .swift
        )
    ]
}