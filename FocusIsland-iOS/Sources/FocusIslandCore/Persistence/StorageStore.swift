import Foundation

public struct FocusSnapshot: Codable, Sendable {
    public var todayMinutes: Int
    public var completedCycles: Int
    public var tasks: [FocusTask]
    public var activeTaskId: String?
    public var sessionLog: [SessionLogItem]
    public var savedDayKey: String

    public init(
        todayMinutes: Int,
        completedCycles: Int,
        tasks: [FocusTask],
        activeTaskId: String?,
        sessionLog: [SessionLogItem],
        savedDayKey: String = Self.currentDayKey()
    ) {
        self.todayMinutes = todayMinutes
        self.completedCycles = completedCycles
        self.tasks = tasks
        self.activeTaskId = activeTaskId
        self.sessionLog = sessionLog
        self.savedDayKey = savedDayKey
    }

    public static func currentDayKey(for date: Date = Date()) -> String {
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.dateFormat = "yyyy-MM-dd"
        return formatter.string(from: date)
    }
}

public final class StorageStore: Sendable {
    private let fileURL: URL

    public init(filename: String = "focusisland_state.json") {
        let baseDir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first
            ?? FileManager.default.temporaryDirectory
        let appDir = baseDir.appendingPathComponent("FocusIsland", isDirectory: true)
        try? FileManager.default.createDirectory(at: appDir, withIntermediateDirectories: true)
        self.fileURL = appDir.appendingPathComponent(filename)
    }

    public func save(_ snapshot: FocusSnapshot) {
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.prettyPrinted]
        encoder.dateEncodingStrategy = .iso8601
        guard let data = try? encoder.encode(snapshot) else { return }
        try? data.write(to: fileURL, options: [.atomic])
    }

    public func load(now: Date = Date()) -> FocusSnapshot? {
        guard let data = try? Data(contentsOf: fileURL) else { return nil }
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        guard var snapshot = try? decoder.decode(FocusSnapshot.self, from: data) else { return nil }

        // Automatically reset daily counters when a new calendar day starts
        let todayKey = FocusSnapshot.currentDayKey(for: now)
        if snapshot.savedDayKey != todayKey {
            snapshot.todayMinutes = 0
            snapshot.completedCycles = 0
            snapshot.savedDayKey = todayKey
        }
        return snapshot
    }
}