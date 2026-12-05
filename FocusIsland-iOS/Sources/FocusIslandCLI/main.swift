import Foundation
import FocusIslandCore

let engine = ChronographEngine()

func renderIslandBanner() {
    let filledDots = Int((engine.progressRatio * 5.0).rounded())
    let leds = (0..<5).map { idx in
        (engine.isRunning && idx <= filledDots) || (idx == 0 && !engine.isRunning) ? "●" : "○"
    }.joined(separator: " ")

    print("\n╭──────────────────────────────────────────────────────────╮")
    print("│ [\(leds)]  \(engine.formattedTime)  ·  \(engine.currentObjectiveTitle)")
    print("│ Track: \(engine.sessionTag.rawValue) | Mode: \(engine.mode.label) | Goal: \(engine.todayMinutes)/\(engine.dailyGoalMin)m")
    print("╰──────────────────────────────────────────────────────────╯")
}

print("FocusIsland Swift Engine CLI")
print("Commands: [s]tart/pause, [t]ick 5m, [c]omplete block, [n]ext track, [a]dd task, [l]ist tasks, [r]eset, [q]uit")

renderIslandBanner()

while true {
    print("\n> ", terminator: "")
    guard let input = readLine()?.trimmingCharacters(in: .whitespacesAndNewlines), !input.isEmpty else {
        continue
    }

    switch input.lowercased() {
    case "s":
        engine.toggleRunning()
        print(engine.isRunning ? "▶ Timer started" : "⏸ Timer paused")
        renderIslandBanner()

    case "t":
        if !engine.isRunning { engine.start() }
        let future = Date().addingTimeInterval(5 * 60)
        if let finished = engine.tick(now: future) {
            print("✓ \(finished.label) completed!")
        } else {
            print("⏩ Fast-forwarded 5 minutes")
        }
        renderIslandBanner()

    case "c":
        if !engine.isRunning { engine.start() }
        let finishTime = Date().addingTimeInterval(TimeInterval(engine.secondsLeft + 1))
        if let finished = engine.tick(now: finishTime) {
            print("🎉 \(finished.label) session complete! (+\(engine.durationsMin[finished] ?? 25)m logged)")
        }
        renderIslandBanner()

    case "n":
        engine.cycleCategory()
        print("Switched track to \(engine.sessionTag.rawValue)")
        renderIslandBanner()

    case "a":
        print("Task title: ", terminator: "")
        if let title = readLine() {
            engine.addTask(title: title)
            print("Pinned: \(engine.currentObjectiveTitle)")
        }
        renderIslandBanner()

    case "l":
        print("\nTasks:")
        for task in engine.tasks {
            let check = task.completed ? "[x]" : "[ ]"
            let pin = task.id == engine.activeTaskId ? " ★ ACTIVE" : ""
            print("  \(check) \(task.title) (\(task.completedPomos)/\(task.estimatePomos) pomos)\(pin)")
        }

    case "r":
        engine.reset()
        print("↺ Timer reset")
        renderIslandBanner()

    case "q":
        print("Goodbye!")
        exit(0)

    default:
        print("Unknown command. Try: s, t, c, n, a, l, r, q")
    }
}