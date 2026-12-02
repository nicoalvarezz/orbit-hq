package orbit.hq.domain

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue

class ServicesTest {
    private val config = OrbitConfig(
        "Daily", "Projects", "TaskForge.md", emptyList(), emptyList(), emptyList(), 80, 50, 30,
    )

    @Test
    fun ignoresFencedTaskExamplesAndResetsInheritanceAtSectionBoundaries() {
        val note = Note(
            "TaskForge.md",
            "TaskForge",
            0.0,
            emptyMap(),
            """
                - [ ] [[Real]]
                ```markdown
                - [ ] Example 📅 2026-01-01
                ```
                ## New section
                  - [ ] Unassigned
                ~~~
                - [x] Example
                ~~~
            """.trimIndent(),
            NoteContext(taskProjects = mapOf("0" to listOf("Projects/Real.md"))),
        )
        val tasks = parseTasks(note, setOf("Projects/Real.md"))
        assertEquals(2, tasks.size)
        assertEquals(listOf("Projects/Real.md"), tasks[0].projectPaths)
        assertEquals(emptyList(), tasks[1].projectPaths)
        assertEquals(6, tasks[1].sourceLine)
    }

    @Test
    fun unreadableTaskLedgerIsUnknownRatherThanEmpty() {
        val ledger = Note(
            "TaskForge.md",
            "TaskForge",
            0.0,
            emptyMap(),
            "",
            NoteContext(issues = listOf(DataIssue("TaskForge.md", "content", "Unavailable"))),
        )
        val state = DashboardService().calculate(listOf(ledger), config, "2026-11-28", 1.0)
        assertNull(state.metrics.single { it.id == "open-tasks" }.value)
    }

    @Test
    fun missingTaskLedgerIsUnknownRatherThanZeroOpenWork() {
        val state = DashboardService().calculate(emptyList(), config, "2026-11-28", 1.0)
        assertNull(state.metrics.single { it.id == "open-tasks" }.value)
        assertNull(state.metrics.single { it.id == "completed" }.value)
        assertNull(state.metrics.single { it.id == "overdue" }.value)
    }

    @Test
    fun relatesChildNotesByNearestUnambiguousProjectFolderWithoutNameMatching() {
        fun project(path: String, status: String = "active") = Note(
            path,
            path.substringAfterLast('/').removeSuffix(".md"),
            0.0,
            mapOf("type" to "project", "status" to status),
            "",
        )
        val course = project("Projects/Course/Actual name.md")
        val other = project("Projects/Other/Other.md", "paused")
        val child = Note("Projects/Course/Lesson.md", "Lesson", 0.0, mapOf("type" to "note"), "")
        val explicit = child.copy(
            path = "Projects/Course/Explicit.md",
            context = NoteContext(projectPaths = listOf(other.path), explicitProject = true),
        )
        val unresolved = child.copy(
            path = "Projects/Course/Unresolved.md",
            context = NoteContext(explicitProject = true),
        )
        val ambiguous = project("Projects/Ambiguous/One.md")
        val second = project("Projects/Ambiguous/Two.md", "completed")
        val orphan = child.copy(path = "Projects/Ambiguous/Child.md")

        val state = DashboardService().calculate(
            listOf(course, other, child, explicit, unresolved, ambiguous, second, orphan),
            config,
            "2026-11-28",
            1.0,
        )

        assertEquals(listOf(child.path), state.projects.single { it.path == course.path }.relatedNotes)
        assertEquals(listOf(explicit.path), state.projects.single { it.path == other.path }.relatedNotes)
        assertTrue(state.projects.filter { it.path in listOf(ambiguous.path, second.path) }.all { it.relatedNotes.isEmpty() })
        assertTrue(state.projects.all { it.taskCompletion == null && it.taskCount == 0 })
        assertEquals(listOf("active", "completed", "paused"), state.projects.map(Project::status).distinct().sorted())
    }

    @Test
    fun invalidCalendarDatesNeverBecomeOverdueWork() {
        val notes = listOf(
            Note(
                "Projects/Invalid.md",
                "Invalid",
                0.0,
                mapOf("type" to "project", "status" to "active", "due_date" to "2026-02-30"),
                "",
            ),
            Note("TaskForge.md", "TaskForge", 0.0, emptyMap(), "- [ ] Invalid 📅 2026-02-30\n- [ ] No deadline"),
        )
        val state = DashboardService().calculate(notes, config, "2026-11-28", 1.0)
        assertEquals(emptyList(), state.attention)
        assertNull(state.projects.single().dueDate)
    }

    @Test
    fun parsesTaskForgeDatesAndCompletion() {
        val note = Note(
            "TaskForge.md", "TaskForge", 0.0, emptyMap(),
            "- [ ] Important work ➕ 2026-11-20 📅 2026-11-27\n- [x] Done ✅ 2026-11-28",
        )
        val tasks = parseTasks(note)
        assertEquals(2, tasks.size)
        assertEquals("Important work", tasks[0].text)
        assertEquals("2026-11-27", tasks[0].dueDate)
        assertTrue(tasks[1].completed)
    }

    @Test
    fun scoresOverdueTaskTransparently() {
        val config = OrbitConfig(
            "Daily", "Projects", "TaskForge.md", emptyList(), emptyList(), listOf("Machine"), 80, 50, 30,
        )
        val taskNote = Note("TaskForge.md", "TaskForge", 0.0, emptyMap(), "- [ ] Late 📅 2026-11-27")
        val state = DashboardService().calculate(listOf(taskNote), config, "2026-11-28", 1.0)
        assertEquals(80, state.attention.single().score)
        assertEquals("Task due 2026-11-27", state.attention.single().reason)
    }

    @Test
    fun treatsPastScheduledOpenTasksAsOverdue() {
        val config = OrbitConfig(
            "Daily", "Projects", "TaskForge.md", emptyList(), emptyList(), listOf("Machine"), 80, 50, 30,
        )
        val taskNote = Note(
            "TaskForge.md",
            "TaskForge",
            0.0,
            emptyMap(),
            "- [ ] Planned work ⏳ 2026-11-24\n- [x] Finished work ⏳ 2026-11-24 ✅ 2026-11-25",
        )

        val state = DashboardService().calculate(listOf(taskNote), config, "2026-11-29", 1.0)

        assertEquals(1, state.metrics.single { it.id == "overdue" }.value)
        assertEquals("Task scheduled 2026-11-24", state.attention.single().reason)
    }

    @Test
    fun countsTaskOnlyOnceWhenDueAndScheduledDatesArePast() {
        val config = OrbitConfig(
            "Daily", "Projects", "TaskForge.md", emptyList(), emptyList(), emptyList(), 80, 50, 30,
        )
        val taskNote = Note(
            "TaskForge.md",
            "TaskForge",
            0.0,
            emptyMap(),
            "- [ ] Late work ⏳ 2026-11-24 📅 2026-11-28",
        )

        val state = DashboardService().calculate(listOf(taskNote), config, "2026-11-29", 1.0)

        assertEquals(1, state.metrics.single { it.id == "overdue" }.value)
        assertEquals(1, state.attention.size)
        assertEquals("Task due 2026-11-28", state.attention.single().reason)
    }

    @Test
    fun rejectsUnsafeConfigurationPaths() {
        val config = OrbitConfig("../Daily", "Projects", "TaskForge.md", emptyList(), emptyList(), emptyList(), 80, 50, 30)
        assertTrue(validateConfig(config).any { it.field == "dailyFolder" })
    }

    @Test
    fun countsOnlyExplicitDailyActivityLines() {
        val content = """
            ## Activity

            - 09:15 [today] planned the day.
            - ordinary note
            - 17:30 [close-day] closed the day.
        """.trimIndent()
        assertEquals(2, extractActivityLines(content).size)
    }

    @Test
    fun buildsSevenCalendarDaysAcrossMonthBoundary() {
        val config = OrbitConfig("Daily", "Projects", "TaskForge.md", emptyList(), emptyList(), emptyList(), 80, 50, 30)
        val daily = Note("Daily/2026-11-01.md", "2026-11-01", 0.0, emptyMap(), "## Activity\n- 09:00 [agent] ran.")
        val state = DashboardService().calculate(listOf(daily), config, "2026-11-01", 1.0)
        assertEquals("2026-10-26", state.weeklyActivity.first().date)
        assertEquals(1, state.weeklyActivity.last().count)
    }
}
