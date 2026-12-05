import SwiftUI
import FocusIslandCore

public enum FocusPalette {
    public static let signalRed = Color(red: 0.878, green: 0.235, blue: 0.122) // #E03C1F
    public static let paperBg = Color(red: 0.953, green: 0.937, blue: 0.902)   // #F3EFE6
    public static let paperCard = Color(red: 0.980, green: 0.973, blue: 0.953) // #FAF8F3
    public static let paperInk = Color(red: 0.090, green: 0.086, blue: 0.078)  // #171614

    public static let oledBg = Color(red: 0.035, green: 0.035, blue: 0.043)    // #09090B
    public static let oledCard = Color(red: 0.067, green: 0.067, blue: 0.078)  // #111114
    public static let islandPill = Color(red: 0.071, green: 0.071, blue: 0.078)// #121214

    public static func background(for theme: ThemePolarity) -> Color {
        theme == .oled ? oledBg : paperBg
    }

    public static func card(for theme: ThemePolarity) -> Color {
        theme == .oled ? oledCard : paperCard
    }

    public static func ink(for theme: ThemePolarity) -> Color {
        theme == .oled ? .white : paperInk
    }
}