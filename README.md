# 🔴 FOCUS_ISLAND // CHRONOGRAPH_OS

[![Live System](https://img.shields.io/badge/LIVE_SYSTEM-VERCEL-121214?style=flat&logo=vercel&logoColor=white)](https://focus-island-omega.vercel.app)
[![iOS CI](https://github.com/TejasSagar03/Focus-Island/actions/workflows/ios-build.yml/badge.svg)](https://github.com/TejasSagar03/Focus-Island/actions/workflows/ios-build.yml)
[![Architecture](https://img.shields.io/badge/ARCHITECTURE-WEB_%2B_SWIFT_6-E03C1F?style=flat)](#)

> **Precision timekeeping meets tactile minimalism. Built across Web & Native iOS.**

**FocusIsland** is an industrial-minimalist Pomodoro chronograph and task cockpit inspired by Dieter Rams' Braun clocks, Swiss grid typography, and Apple's Dynamic Island. Engineered as a unified monorepo, it pairs a zero-latency **React + TypeScript** web interface with a native **Swift 6 + SwiftUI + ActivityKit** iOS architecture.

---

## ⏱️ CHRONOGRAPH // ARCHITECTURE

```text
Focus-Island/
├── focus-island/              # Web Interface (React 19 · TypeScript · Framer Motion)
├── FocusIsland-iOS/           # Native Apple & Cross-Platform Swift 6 Package
│   ├── Sources/
│   │   ├── FocusIslandCore/   # Drift-free engine, models & daily JSON persistence
│   │   ├── FocusIslandCLI/    # Native terminal chronograph runner
│   │   └── FocusIslandApp/    # iOS 18 SwiftUI views, haptics & ActivityKit Live Activity
│   └── Tests/
│       └── FocusIslandCoreTests/
└── .github/workflows/
    └── ios-build.yml          # Automated macOS XCTest & iOS 18 Simulator xcodebuild CI