// swift-tools-version:6.1
import PackageDescription

let package = Package(
    name: "DriverApp",
    defaultLocalization: "en",
    platforms: [
        .iOS(.v16),
    ],
    dependencies: [
        .package(
            url: "https://github.com/supabase/supabase-swift.git",
            exact: "2.55.8"
        ),
    ],
    targets: [
        .target(
            name: "DriverApp",
            dependencies: [
                .product(name: "Supabase", package: "supabase-swift"),
            ],
            path: "Sources/DriverApp"
        ),
        .testTarget(
            name: "DriverAppTests",
            dependencies: ["DriverApp"],
            path: "Tests/DriverAppTests"
        ),
    ]
)
