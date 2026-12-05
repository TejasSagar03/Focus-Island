import XCTest
@testable import FocusIslandCore

final class ChronographEngineTests: XCTestCase {
    func testFocusCompletionLogsMinutesAndIncrementsCycle() {
        let engine = ChronographEngine(store: nil)
        let startTime = Date()

        engine.start(now: startTime)
        XCTAssertTrue(engine.isRunning)

        let endTime = startTime.addingTimeInterval(25 * 60)
        let finished = engine.tick(now: endTime)

        XCTAssertEqual(finished, .focus)
        XCTAssertFalse(engine.isRunning)
        XCTAssertEqual(engine.todayMinutes, 25)
        XCTAssertEqual(engine.completedCycles, 1)
        XCTAssertEqual(engine.activeTask?.completedPomos, 1)
    }

    func testAutoFlowTriggersLongBreakEveryFourthCycle() {
        let engine = ChronographEngine(store: nil)
        engine.autoFlow = true
        var clock = Date()

        for cycle in 1...4 {
            if !engine.isRunning {
                engine.start(now: clock)
            }
            let focusSecs = TimeInterval(engine.secondsLeft)
            clock = clock.addingTimeInterval(focusSecs)
            _ = engine.tick(now: clock)

            if cycle < 4 {
                XCTAssertEqual(engine.mode, .shortBreak)
                let breakSecs = TimeInterval(engine.secondsLeft)
                clock = clock.addingTimeInterval(breakSecs)
                _ = engine.tick(now: clock)
                XCTAssertEqual(engine.mode, .focus)
            } else {
                XCTAssertEqual(engine.mode, .longBreak)
            }
        }
    }
}