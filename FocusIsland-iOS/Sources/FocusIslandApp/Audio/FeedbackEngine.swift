import Foundation

#if os(iOS)
import UIKit
import AudioToolbox
#endif

@MainActor
public final class FeedbackEngine {
    public static let shared = FeedbackEngine()

    #if os(iOS)
    private let selectionGenerator = UISelectionFeedbackGenerator()
    private let impactGenerator = UIImpactFeedbackGenerator(style: .medium)
    private let notificationGenerator = UINotificationFeedbackGenerator()
    #endif

    private init() {
        #if os(iOS)
        selectionGenerator.prepare()
        impactGenerator.prepare()
        notificationGenerator.prepare()
        #endif
    }

    /// Subtle mechanical tick when rotating the Braun dial by 1-minute increments
    public func dialTick() {
        #if os(iOS)
        selectionGenerator.selectionChanged()
        selectionGenerator.prepare()
        #endif
    }

    /// Tactile click for start, pause, reset, and pin actions
    public func buttonTap() {
        #if os(iOS)
        impactGenerator.impactOccurred(intensity: 0.75)
        impactGenerator.prepare()
        #endif
    }

    /// Crisp chime + success haptic when a focus or break block finishes
    public func sessionComplete() {
        #if os(iOS)
        notificationGenerator.notificationOccurred(.success)
        AudioServicesPlaySystemSound(1057) // Clean crisp glass/tink tone
        notificationGenerator.prepare()
        #endif
    }
}