// swift-tools-version: 6.0
import PackageDescription

var targets: [Target] = [
    .target(
        name: "FocusIslandCore",
        path: "Sources/FocusIslandCore"
    ),
    .executableTarget(
        name: "FocusIslandCLI",
        dependencies: ["FocusIslandCore"],
        path: "Sources/FocusIslandCLI"
    ),
    .testTarget(
        name: "FocusIslandCoreTests",
        dependencies: ["FocusIslandCore"],
        path: "Tests/FocusIslandCoreTests"
    )
]

#if os(iOS) || os(macOS)
targets.append(
    .target(
        name: "FocusIslandApp",
        dependencies: ["FocusIslandCore"],
        path: "Sources/FocusIslandApp"
    )
)
#endif

let package = Package(
    name: "FocusIsland",
    platforms: [
        .iOS(.v18),
        .macOS(.v15)
    ],
    products: [
        .library(name: "FocusIslandCore", targets: ["FocusIslandCore"]),
        .executable(name: "FocusIslandCLI", targets: ["FocusIslandCLI"])
    ],
    targets: targets
)