import Foundation
#if canImport(Observation)
import Observation
#endif

#if canImport(Observation)
@Observable
#endif
public final class ChronographEngine: @unchecked Sendable {
    public private(set) var mode: TimerMode = .focus
    public private(set) var sessionTag: SessionCategory = .deepWork
    public private(set) var durationsMin: [TimerMode: Int] = [
        .focus: 25,
        .shortBreak: 5,
        .longBreak: 15
    ]

    public private(set) var secondsLeft: Int = 25 * 60
    public private(set) var isRunning: Bool = false
    public var autoFlow: Bool = false

    public private(set) var todayMinutes: Int = 0
    public private(set) var completedCycles: Int = 0
    public let dailyGoalMin: Int = 120

    public private(set) var tasks: [FocusTask] = FocusTask.starterTasks
    public private(set) var activeTaskId: String? = "2"
    public var customSessionTitle: String = ""
    public private(set) var sessionLog: [SessionLogItem] = []

    private var endDate: Date?
    private let store: StorageStore?

    public init(store: StorageStore? = StorageStore()) {
        self.store = store
        if let saved = store?.load() {
            self.todayMinutes = saved.todayMinutes
            self.completedCycles = saved.completedCycles
            self.tasks = saved.tasks
            self.activeTaskId = saved.activeTaskId
            self.sessionLog = saved.sessionLog
        }
    }

    private func persist() {
        store?.save(
            FocusSnapshot(
                todayMinutes: todayMinutes,
                completedCycles: completedCycles,
                tasks: tasks,
                activeTaskId: activeTaskId,
                sessionLog: sessionLog
            )
        )
    }

    // MARK: - Computed Telemetry

    public var activeTask: FocusTask? {
        tasks.first { $0.id == activeTaskId && !$0.completed }
    }

    public var currentObjectiveTitle: String {
        if let active = activeTask {
            return active.title
        }
        return customSessionTitle.isEmpty ? "Deep Work Session" : customSessionTitle
    }

    public var totalModeSeconds: Int {
        (durationsMin[mode] ?? mode.defaultMinutes) * 60
    }

    public var progressRatio: Double {
        let total = Double(max(1, totalModeSeconds))
        let elapsed = Double(totalModeSeconds - secondsLeft)
        return min(1.0, max(0.0, elapsed / total))
    }

    public var formattedTime: String {
        let mins = secondsLeft / 60
        let secs = secondsLeft % 60
        return String(format: "%02d:%02d", mins, secs)
    }

    // MARK: - Timer Controls

    public func start(now: Date = Date()) {
        guard !isRunning else { return }
        if secondsLeft <= 0 {
            secondsLeft = totalModeSeconds
        }
        endDate = now.addingTimeInterval(TimeInterval(secondsLeft))
        isRunning = true
    }

    public func pause(now: Date = Date()) {
        guard isRunning else { return }
        tick(now: now)
        endDate = nil
        isRunning = false
    }

    public func toggleRunning(now: Date = Date()) {
        if isRunning {
            pause(now: now)
        } else {
            start(now: now)
        }
    }

    public func reset() {
        endDate = nil
        isRunning = false
        secondsLeft = totalModeSeconds
    }

    public func switchMode(_ nextMode: TimerMode, autoStart: Bool = false, now: Date = Date()) {
        mode = nextMode
        secondsLeft = (durationsMin[nextMode] ?? nextMode.defaultMinutes) * 60
        endDate = nil
        isRunning = false
        if autoStart {
            start(now: now)
        }
    }

    public func setDuration(minutes: Int, now: Date = Date()) {
        let clamped = min(180, max(1, minutes))
        durationsMin[mode] = clamped
        secondsLeft = clamped * 60
        if isRunning {
            endDate = now.addingTimeInterval(TimeInterval(secondsLeft))
        }
    }

    @discardableResult
    public func tick(now: Date = Date()) -> TimerMode? {
        guard isRunning, let endDate else { return nil }
        let remaining = max(0, Int(ceil(endDate.timeIntervalSince(now))))
        secondsLeft = remaining

        if remaining <= 0 {
            self.endDate = nil
            self.isRunning = false
            let finished = mode
            completeSession(finishedMode: finished, now: now)
            return finished
        }
        return nil
    }

    private func completeSession(finishedMode: TimerMode, now: Date) {
        let loggedMins = durationsMin[finishedMode] ?? finishedMode.defaultMinutes

        if finishedMode == .focus {
            todayMinutes += loggedMins
            completedCycles += 1

            sessionLog.insert(
                SessionLogItem(
                    title: currentObjectiveTitle,
                    minutes: loggedMins,
                    tag: sessionTag,
                    finishedAt: now
                ),
                at: 0
            )

            if let activeId = activeTaskId,
               let index = tasks.firstIndex(where: { $0.id == activeId }) {
                tasks[index].completedPomos += 1
                tasks[index].estimatePomos = max(
                    tasks[index].estimatePomos,
                    tasks[index].completedPomos
                )
            }
            persist()
        }

        if autoFlow {
            let nextMode: TimerMode =
                finishedMode == .focus
                ? (completedCycles % 4 == 0 ? .longBreak : .shortBreak)
                : .focus
            switchMode(nextMode, autoStart: true, now: now)
        }
    }

    // MARK: - Task Management

    public func addTask(title: String, estimatePomos: Int = 1) {
        let trimmed = title.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }
        let task = FocusTask(
            title: trimmed,
            estimatePomos: estimatePomos,
            tag: sessionTag
        )
        tasks.insert(task, at: 0)
        activeTaskId = task.id
        persist()
    }

    public func toggleTask(id: String) {
        guard let idx = tasks.firstIndex(where: { $0.id == id }) else { return }
        tasks[idx].completed.toggle()
        if id == activeTaskId && tasks[idx].completed {
            activeTaskId = tasks.first(where: { !$0.completed })?.id
        }
        persist()
    }

    public func pinTask(id: String) {
        guard let task = tasks.first(where: { $0.id == id && !$0.completed }) else { return }
        activeTaskId = task.id
        sessionTag = task.tag
        persist()
    }

    public func cycleCategory() {
        sessionTag = sessionTag.next()
    }
}