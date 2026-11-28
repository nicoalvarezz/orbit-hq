plugins {
    base
}

tasks.register<Exec>("buildPlugin") {
    group = "build"
    description = "Builds Kotlin/JS and the installable Obsidian plugin."
    dependsOn(":core:jsBrowserProductionLibraryDistribution")
    commandLine("npm", "run", "build:plugin")
}
