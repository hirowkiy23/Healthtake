// swift-tools-version:6.1
import PackageDescription

let package = Package(
    name: "CustomerApp",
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
            name: "CustomerApp",
            dependencies: [
                .product(name: "Supabase", package: "supabase-swift"),
            ],
            path: "Sources/CustomerApp"
        ),
        .testTarget(
            name: "CustomerAppTests",
            dependencies: ["CustomerApp"],
            path: "Tests/CustomerAppTests"
        ),
    ]
)
