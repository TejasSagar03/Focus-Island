import Foundation

public struct SessionLogItem: Identifiable, Codable, Equatable, Sendable {
    public let id: String
    public let title: String
    public let minutes: Int
    public let tag: SessionCategory
    public let finishedAt: Date

    public init(
        id: String = UUID().uuidString,
        title: String,
        minutes: Int,
        tag: SessionCategory,
        finishedAt: Date = Date()
    ) {
        self.id = id
        self.title = title
        self.minutes = minutes
        self.tag = tag
        self.finishedAt = finishedAt
    }
}