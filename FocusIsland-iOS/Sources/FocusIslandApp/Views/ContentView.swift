import SwiftUI
import FocusIslandCore

public struct ContentView: View {
    @State private var engine = ChronographEngine()
    @State private var theme: ThemePolarity = .paper
    @State private var clockFace: ClockFace = .dial
    @State private var standbyMode = false
    @State private var newTaskTitle = ""

    public init() {}

    public var body: some View {
        let ink = FocusPalette.ink(for: theme)

        ZStack {
            FocusPalette.background(for: theme)
                .ignoresSafeArea()

            ScrollView {
                VStack(spacing: 18) {
                    DynamicIslandHeader(engine: engine)

                    // Timer Card
                    VStack(spacing: 16) {
                        HStack {
                            ForEach(TimerMode.allCases, id: \.self) { m in
                                Button {
                                    FeedbackEngine.shared.buttonTap()
                                    engine.switchMode(m)
                                } label: {
                                    Text("\(m.label) \(engine.durationsMin[m] ?? m.defaultMinutes)m")
                                        .font(.system(size: 12, weight: .medium))
                                        .foregroundStyle(
                                            engine.mode == m
                                                ? (theme == .oled ? .black : .white)
                                                : ink.opacity(0.6)
                                        )
                                        .padding(.horizontal, 12)
                                        .padding(.vertical, 6)
                                        .background(
                                            engine.mode == m ? ink : Color.clear,
                                            in: Capsule()
                                        )
                                }
                            }

                            Spacer()

                            Button {
                                FeedbackEngine.shared.buttonTap()
                                clockFace = clockFace.next()
                            } label: {
                                Text(clockFace.rawValue.uppercased())
                                    .font(.system(size: 10, weight: .semibold, design: .monospaced))
                                    .foregroundStyle(FocusPalette.signalRed)
                                    .padding(.horizontal, 10)
                                    .padding(.vertical, 5)
                                    .overlay(Capsule().stroke(ink.opacity(0.15), lineWidth: 1))
                            }
                        }

                        if clockFace == .dial {
                            BraunDialView(engine: engine, theme: theme)
                        } else if clockFace == .nothing {
                            DotMatrixClockView(
                                timeString: engine.formattedTime,
                                isRunning: engine.isRunning,
                                inkColor: ink
                            )
                        } else {
                            Text(engine.formattedTime)
                                .font(.system(size: 64, weight: .bold, design: .monospaced))
                                .foregroundStyle(ink)
                                .padding(.vertical, 24)
                        }

                        HStack(spacing: 12) {
                            Button {
                                FeedbackEngine.shared.buttonTap()
                                engine.toggleRunning()
                            } label: {
                                Label(
                                    engine.isRunning ? "Pause" : "Start Focus",
                                    systemImage: engine.isRunning ? "pause.fill" : "play.fill"
                                )
                                .font(.system(size: 14, weight: .semibold))
                                .foregroundStyle(.white)
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 14)
                                .background(FocusPalette.signalRed, in: Capsule())
                            }

                            Button {
                                FeedbackEngine.shared.buttonTap()
                                engine.reset()
                                #if os(iOS)
                                LiveActivityManager.shared.sync(with: engine)
                                #endif
                            } label: {
                                Image(systemName: "arrow.counterclockwise")
                                    .foregroundStyle(ink)
                                    .padding(14)
                                    .overlay(Circle().stroke(ink.opacity(0.15), lineWidth: 1))
                            }
                        }
                    }
                    .padding(20)
                    .background(
                        FocusPalette.card(for: theme),
                        in: RoundedRectangle(cornerRadius: 28, style: .continuous)
                    )
                    .overlay(
                        RoundedRectangle(cornerRadius: 28, style: .continuous)
                            .stroke(ink.opacity(0.08), lineWidth: 1)
                    )

                    // Tasks Card
                    VStack(alignment: .leading, spacing: 12) {
                        HStack {
                            Text("TASKS")
                                .font(.system(size: 10, weight: .semibold, design: .monospaced))
                                .foregroundStyle(ink.opacity(0.6))

                            Spacer()

                            HStack(spacing: 12) {
                                Button("STANDBY") {
                                    FeedbackEngine.shared.buttonTap()
                                    standbyMode = true
                                }
                                .font(.system(size: 10, weight: .semibold, design: .monospaced))
                                .foregroundStyle(FocusPalette.signalRed)

                                Button {
                                    FeedbackEngine.shared.buttonTap()
                                    theme = (theme == .paper) ? .oled : .paper
                                } label: {
                                    Text(theme.rawValue.uppercased())
                                        .font(.system(size: 10, weight: .semibold, design: .monospaced))
                                        .foregroundStyle(ink)
                                }
                            }
                        }

                        HStack {
                            TextField("Add a task...", text: $newTaskTitle)
                                .textFieldStyle(.plain)
                                .foregroundStyle(ink)

                            Button {
                                FeedbackEngine.shared.buttonTap()
                                engine.addTask(title: newTaskTitle)
                                newTaskTitle = ""
                            } label: {
                                Image(systemName: "plus")
                                    .foregroundStyle(theme == .oled ? .black : .white)
                                    .padding(8)
                                    .background(ink, in: Circle())
                            }
                        }

                        ForEach(engine.tasks) { task in
                            HStack {
                                Button {
                                    FeedbackEngine.shared.buttonTap()
                                    engine.toggleTask(id: task.id)
                                } label: {
                                    Image(systemName: task.completed ? "checkmark.circle.fill" : "circle")
                                        .foregroundStyle(
                                            task.completed ? FocusPalette.signalRed : ink.opacity(0.4)
                                        )
                                }

                                Text(task.title)
                                    .font(.system(size: 14))
                                    .strikethrough(task.completed)
                                    .foregroundStyle(ink.opacity(task.completed ? 0.35 : 1.0))

                                Spacer()

                                if !task.completed {
                                    Button("Pin") {
                                        FeedbackEngine.shared.buttonTap()
                                        engine.pinTask(id: task.id)
                                    }
                                    .font(.system(size: 11, weight: .medium))
                                    .foregroundStyle(
                                        task.id == engine.activeTaskId ? .white : ink.opacity(0.7)
                                    )
                                    .padding(.horizontal, 10)
                                    .padding(.vertical, 4)
                                    .background(
                                        task.id == engine.activeTaskId ? FocusPalette.signalRed : Color.clear,
                                        in: Capsule()
                                    )
                                }
                            }
                            .padding(.vertical, 4)
                        }
                    }
                    .padding(20)
                    .background(
                        FocusPalette.card(for: theme),
                        in: RoundedRectangle(cornerRadius: 28, style: .continuous)
                    )
                    .overlay(
                        RoundedRectangle(cornerRadius: 28, style: .continuous)
                            .stroke(ink.opacity(0.08), lineWidth: 1)
                    )
                }
                .padding(16)
            }
        }
        #if os(iOS)
        .fullScreenCover(isPresented: $standbyMode) {
            StandByView(engine: engine) {
                standbyMode = false
            }
        }
        .onChange(of: engine.isRunning) { _, _ in
            LiveActivityManager.shared.sync(with: engine)
        }
        .onChange(of: engine.activeTaskId) { _, _ in
            LiveActivityManager.shared.sync(with: engine)
        }
        .onChange(of: engine.mode) { _, _ in
            LiveActivityManager.shared.sync(with: engine)
        }
        #else
        .sheet(isPresented: $standbyMode) {
            StandByView(engine: engine) {
                standbyMode = false
            }
            .frame(minWidth: 600, minHeight: 400)
        }
        #endif
        .task {
            while !Task.isCancelled {
                try? await Task.sleep(for: .milliseconds(250))
                if engine.isRunning {
                    if engine.tick() != nil {
                        FeedbackEngine.shared.sessionComplete()
                    }
                }
            }
        }
    }
}