import SwiftUI
import FocusIslandCore

public struct BraunDialView: View {
    public let engine: ChronographEngine
    public let theme: ThemePolarity

    @State private var isDragging = false
    @State private var lastTickMinute: Int = -1

    public init(engine: ChronographEngine, theme: ThemePolarity) {
        self.engine = engine
        self.theme = theme
    }

    public var body: some View {
        let ink = FocusPalette.ink(for: theme)
        let elapsed = Double(max(0, engine.totalModeSeconds - engine.secondsLeft))
        let activeMins = Double(engine.durationsMin[engine.mode] ?? 25)

        let minuteDegrees: Double = isDragging
            ? (activeMins.truncatingRemainder(dividingBy: 60) / 60.0) * 360.0
            : engine.isRunning
            ? ((elapsed / 60.0).truncatingRemainder(dividingBy: 60) / 60.0) * 360.0
            : ((Double(engine.secondsLeft) / 60.0).truncatingRemainder(dividingBy: 60) / 60.0) * 360.0

        let secondDegrees: Double = isDragging
            ? 0
            : (elapsed.truncatingRemainder(dividingBy: 60) / 60.0) * 360.0

        ZStack {
            Canvas { context, size in
                let center = CGPoint(x: size.width / 2, y: size.height / 2)
                let radius = min(size.width, size.height) / 2 - 16

                // Base track ring
                var trackPath = Path()
                trackPath.addArc(center: center, radius: radius, startAngle: .zero, endAngle: .degrees(360), clockwise: false)
                context.stroke(trackPath, with: .color(ink.opacity(0.12)), lineWidth: 3)

                // Active Signal Red progress arc
                let ratio = isDragging ? (activeMins / 60.0) : engine.progressRatio
                var progressPath = Path()
                progressPath.addArc(
                    center: center,
                    radius: radius,
                    startAngle: .degrees(-90),
                    endAngle: .degrees(-90 + 360 * ratio),
                    clockwise: false
                )
                context.stroke(
                    progressPath,
                    with: .color(FocusPalette.signalRed),
                    style: StrokeStyle(lineWidth: 3.5, lineCap: .round)
                )

                // 60 precision tick marks
                for i in 0..<60 {
                    let angle = Angle.degrees(Double(i) * 6.0 - 90.0).radians
                    let isQuarter = i % 15 == 0
                    let isMajor = i % 5 == 0
                    let innerR = radius - (isQuarter ? 16 : isMajor ? 11 : 6)
                    let outerR = radius - 3

                    var tick = Path()
                    tick.move(to: CGPoint(
                        x: center.x + CGFloat(cos(angle)) * innerR,
                        y: center.y + CGFloat(sin(angle)) * innerR
                    ))
                    tick.addLine(to: CGPoint(
                        x: center.x + CGFloat(cos(angle)) * outerR,
                        y: center.y + CGFloat(sin(angle)) * outerR
                    ))

                    context.stroke(
                        tick,
                        with: .color(isQuarter ? FocusPalette.signalRed : ink.opacity(isMajor ? 0.55 : 0.22)),
                        style: StrokeStyle(lineWidth: isQuarter ? 2 : isMajor ? 1.4 : 0.9, lineCap: .round)
                    )
                }
            }
            .frame(width: 260, height: 260)

            // Minute Hand
            RoundedRectangle(cornerRadius: 2)
                .fill(ink)
                .frame(width: 3.2, height: 84)
                .offset(y: -30)
                .rotationEffect(.degrees(minuteDegrees))

            // Second Hand (Signal Red)
            RoundedRectangle(cornerRadius: 1)
                .fill(FocusPalette.signalRed)
                .frame(width: 1.6, height: 106)
                .offset(y: -36)
                .rotationEffect(.degrees(secondDegrees))

            // Center Cap
            Circle()
                .fill(FocusPalette.signalRed)
                .frame(width: 9, height: 9)

            // Bottom Digital Pill
            VStack {
                Spacer()
                Text(engine.formattedTime)
                    .font(.system(size: 12, weight: .semibold, design: .monospaced))
                    .foregroundStyle(ink)
                    .padding(.horizontal, 14)
                    .padding(.vertical, 5)
                    .background(FocusPalette.card(for: theme), in: Capsule())
                    .overlay(Capsule().stroke(ink.opacity(0.12), lineWidth: 1))
                    .padding(.bottom, 26)
            }
            .frame(width: 260, height: 260)
        }
        .gesture(
            DragGesture(minimumDistance: 0)
                .onChanged { value in
                    guard !engine.isRunning else { return }
                    isDragging = true
                    let dx = value.location.x - 130
                    let dy = value.location.y - 130
                    var deg = atan2(dy, dx) * 180 / .pi + 90
                    if deg < 0 { deg += 360 }
                    let rawMins = Int((deg / 360.0 * 60.0).rounded())
                    let resolvedMins = rawMins == 0 ? 60 : rawMins

                    if resolvedMins != lastTickMinute {
                        lastTickMinute = resolvedMins
                        engine.setDuration(minutes: resolvedMins)
                        FeedbackEngine.shared.dialTick()
                    }
                }
                .onEnded { _ in
                    isDragging = false
                    lastTickMinute = -1
                }
        )
    }
}