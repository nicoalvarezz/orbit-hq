package orbit.hq.interop

import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlin.test.Test
import kotlin.test.assertEquals

class OrbitBridgeTest {
    @Test
    fun invalidMetadataIsReportedWithoutHidingHealthyRecords() = runTest {
        val dashboard = OrbitDashboard(ConfigInput("Daily", "Projects", "TaskForge.md", emptyArray(), emptyArray(), emptyArray(), 80, 50, 30), "2026-11-28")
        dashboard.replaceNotes(arrayOf(
            NoteInput("Projects/Invalid.md", "Invalid", 0.0, """{"type":"project","status":"invented","due_date":"2026-02-30"}""", ""),
            NoteInput("Projects/Broken.md", "Broken", 0.0, "{", ""),
            NoteInput("Projects/Healthy.md", "Healthy", 0.0, """{"type":"project","status":"active"}""", ""),
            NoteInput("TaskForge.md", "TaskForge", 0.0, "{}", "- [ ] Bad 📅 2026-02-30"),
        ))
        val result = CompletableDeferred<String>()
        dashboard.subscribe { result.complete(it) }
        try {
            val state = Json.parseToJsonElement(result.await()).jsonObject
            val fields = state["dataIssues"]?.jsonArray?.map { it.jsonObject.getValue("field").jsonPrimitive.content }.orEmpty()
            assertEquals(listOf("dueDate", "due_date", "frontmatter", "status"), fields.sorted())
            assertEquals(2, state.getValue("projects").jsonArray.size)
            assertEquals(0, state.getValue("attention").jsonArray.size)
        } finally { dashboard.close() }
    }

    @Test
    fun countsOnlyAuthoritativeTasksWithResolvedProjectLinksAndNestedInheritance() = runTest {
        val dashboard = OrbitDashboard(ConfigInput("Daily", "Projects", "TaskForge.md", emptyArray(), emptyArray(), emptyArray(), 80, 50, 30), "2026-11-28")
        dashboard.replaceNotes(arrayOf(
            NoteInput("Projects/Real.md", "Real", 0.0, """{"type":"project","status":"active"}""", "- [ ] Not a task source"),
            NoteInput("TaskForge.md", "TaskForge", 0.0, "{}",
                "- [ ] [[Real]]\n  - [x] Child\n- [ ] Real prefix is not a relationship",
                """{"taskProjects":{"0":["Projects/Real.md"]}}"""),
        ))
        val result = CompletableDeferred<String>()
        dashboard.subscribe { result.complete(it) }
        try {
            val state = Json.parseToJsonElement(result.await()).jsonObject
            val project = state.getValue("projects").jsonArray.single().jsonObject
            assertEquals("2", project["taskCount"]?.jsonPrimitive?.content)
            assertEquals("1", project["completedTaskCount"]?.jsonPrimitive?.content)
            assertEquals("0.5", project["taskCompletion"]?.jsonPrimitive?.content)
        } finally { dashboard.close() }
    }


    @Test
    fun structuredMetadataDoesNotDiscardScalarProjectProperties() = runTest {
        val dashboard = OrbitDashboard(ConfigInput("Daily", "Projects", "TaskForge.md", emptyArray(), emptyArray(), emptyArray(), 80, 50, 30), "2026-11-28")
        dashboard.replaceNotes(arrayOf(NoteInput("Projects/Real.md", "Real", 0.0,
            """{"type":"project","status":"active","due_date":null,"tags":["one"],"count":4,"details":{"enabled":true}}""", "")))
        val result = CompletableDeferred<String>()
        val subscription = dashboard.subscribe { result.complete(it) }
        try {
            val state = Json.parseToJsonElement(result.await()).jsonObject
            assertEquals("Real", state.getValue("projects").jsonArray.single().jsonObject.getValue("name").jsonPrimitive.content)
        } finally {
            dashboard.unsubscribe(subscription)
            dashboard.close()
        }
    }

    @Test
    fun noteCountReactsToUpsertAndRemove() = runTest {
        val dashboard = OrbitDashboard(
            ConfigInput("Daily", "Projects", "TaskForge.md", emptyArray(), emptyArray(), emptyArray(), 80, 50, 30),
            "2026-11-28",
        )
        val upserted = CompletableDeferred<Unit>()
        val removed = CompletableDeferred<Unit>()
        val subscription = dashboard.subscribe { snapshot ->
            when (Json.parseToJsonElement(snapshot).jsonObject.getValue("noteCount").jsonPrimitive.content) {
                "1" -> upserted.complete(Unit)
                "0" -> if (upserted.isCompleted) removed.complete(Unit)
            }
        }
        try {
            dashboard.upsertNote(NoteInput("Notes/One.md", "One", 0.0, "{}", ""))
            upserted.await()
            dashboard.removeNote("Notes/One.md")
            removed.await()
        } finally {
            dashboard.unsubscribe(subscription)
            dashboard.close()
        }
    }

    @Test
    fun dateUpdateRecalculatesAttentionWithoutRestartingTheBridge() = runTest {
        val dashboard = OrbitDashboard(
            ConfigInput("Daily", "Projects", "TaskForge.md", emptyArray(), emptyArray(), emptyArray(), 80, 50, 30),
            "2026-11-28",
        )
        dashboard.replaceNotes(arrayOf(
            NoteInput("TaskForge.md", "TaskForge", 0.0, "{}", "- [ ] Review 📅 2026-11-28"),
        ))
        val initial = CompletableDeferred<Unit>()
        val rolledOver = CompletableDeferred<Unit>()
        val subscription = dashboard.subscribe { snapshot ->
            val attention = Json.parseToJsonElement(snapshot).jsonObject.getValue("attention").jsonArray
            val reason = attention.singleOrNull()?.jsonObject?.getValue("reason")?.jsonPrimitive?.content
            if (reason == "Scheduled or due today") initial.complete(Unit)
            if (reason == "Task due 2026-11-28") rolledOver.complete(Unit)
        }
        try {
            initial.await()
            dashboard.updateDate("2026-11-29")
            rolledOver.await()
        } finally {
            dashboard.unsubscribe(subscription)
            dashboard.close()
        }
    }
}
