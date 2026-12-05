# FocusIsland

[![Build FocusIsland iOS SwiftUI](https://github.com/TejasSagar03/Focus-Island/actions/workflows/ios-build.yml/badge.svg)](https://github.com/TejasSagar03/Focus-Island/actions/workflows/ios-build.yml)

A tactile, industrial-minimalist Pomodoro chronograph and task cockpit inspired by Dieter Rams' Braun clocks and Nothing OS dot-matrix typography—engineered as a unified monorepo spanning **React + TypeScript** on the web and **Swift 6 + SwiftUI + ActivityKit** on iOS.

**Live Web App:** [focus-island-omega.vercel.app](https://focus-island-omega.vercel.app)

---

## Monorepo Architecture

```text
Focus-Island/
├── focus-island/              # React 19 + TypeScript + Tailwind CSS Web App (PWA)
├── FocusIsland-iOS/           # Swift 6 Multi-Target Package
│   ├── Sources/
│   │   ├── FocusIslandCore/   # Cross-platform engine, models & JSON persistence
│   │   ├── FocusIslandCLI/    # Native terminal chronograph runner
│   │   └── FocusIslandApp/    # iOS 18 SwiftUI views, haptics & ActivityKit Live Activity
│   └── Tests/
│       └── FocusIslandCoreTests/
└── .github/workflows/
    └── ios-build.yml          # Automated macOS XCTest + iOS Simulator xcodebuild CI