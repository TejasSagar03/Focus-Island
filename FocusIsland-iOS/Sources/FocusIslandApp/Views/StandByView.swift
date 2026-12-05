import SwiftUI
import FocusIslandCore

public struct StandByView: View {
    public let engine: ChronographEngine
    public let onExit: () -> Void

    @State private var pixelShift: CGSize = .zero

    public init(engine: ChronographEngine, onExit: @escaping () -> Void) {
        self.engine = engine
        self.onExit = onExit
    }

    public var body: some View {
        ZStack {
            Color(red: 0.031, green: 0.031, blue: 0.039) // #08080A True OLED Black
                .ignoresSafeArea()

            VStack {
                // Top Telemetry Bar
                HStack {
                    HStack(spacing: 8) {
                        Circle()
                            .fill(FocusPalette.signalRed)
                            .frame(width: 8, height: 8)
                        Text("STANDBY · \(engine.sessionTag.rawValue)")
                            .font(.system(size: 11, weight: .semibold, design: .monospaced))
                            .foregroundStyle(.white.opacity(0.6))
                    }

                    Spacer()

                    Button(action: onExit) {
                        Label("Exit", systemImage: "arrow.down.right.and.arrow.up.left")
                            .font(.system(size: 11, weight: .semibold, design: .monospaced))
                            .foregroundStyle(.white)
                            .padding(.horizontal, 14)
                            .padding(.vertical, 7)
                            .background(Color.white.opacity(0.08), in: Capsule())
                            .overlay(Capsule().stroke(Color.white.opacity(0.15), lineWidth: 1))
                    }
                }

                Spacer()

                // Anti-Burn-In Shifting Center Clock
                VStack(spacing: 20) {
                    Text(engine.currentObjectiveTitle)
                        .font(.system(size: 32, design: .serif))
                        .italic()
                        .foregroundStyle(.white.opacity(0.9))
                        .lineLimit(1)

                    Text(engine.formattedTime)
                        .font(.system(size: 86, weight: .bold, design: .monospaced))
                        .foregroundStyle(.white)

                    ProgressView(value: engine.progressRatio)
                        .tint(FocusPalette.signalRed)
                        .frame(maxWidth: 280)
                }
                .offset(pixelShift)
                .animation(.easeInOut(duration: 1.5), value: pixelShift)

                Spacer()

                // Bottom Controls
                HStack(spacing: 14) {
                    Button {
                        engine.toggleRunning()
                    } label: {
                        Label(engine.isRunning ? "Pause" : "Resume", systemImage: engine.isRunning ? "pause.fill" : "play.fill")
                            .font(.system(size: 14, weight: .semibold))
                            .foregroundStyle(.white)
                            .padding(.horizontal, 28)
                            .padding(.vertical, 14)
                            .background(FocusPalette.signalRed, in: Capsule())
                    }

                    Button {
                        engine.reset()
                    } label: {
                        Image(systemName: "arrow.counterclockwise")
                            .foregroundStyle(.white)
                            .padding(14)
                            .background(Color.white.opacity(0.08), in: Circle())
                            .overlay(Circle().stroke(Color.white.opacity(0.15), lineWidth: 1))
                    }
                }
            }
            .padding(24)
        }
        .task {
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(30))
                pixelShift = CGSize(
                    width: CGFloat.random(in: -6...6),
                    height: CGFloat.random(in: -6...6)
                )
            }
        }
    }
}