package orbit.hq.domain

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class ServicesTest {
    @Test
    fun parsesTaskForgeDatesAndCompletion() {
        val note = Note(
            "TaskForge.md", "TaskForge", 0.0, 0.0, emptyMap(), emptyList(),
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
        val taskNote = Note("TaskForge.md", "TaskForge", 0.0, 0.0, emptyMap(), emptyList(), "- [ ] Late 📅 2026-11-27")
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
            0.0,
            emptyMap(),
            emptyList(),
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
            0.0,
            emptyMap(),
            emptyList(),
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
        val daily = Note("Daily/2026-11-01.md", "2026-11-01", 0.0, 0.0, emptyMap(), emptyList(), "## Activity\n- 09:00 [agent] ran.")
        val state = DashboardService().calculate(listOf(daily), config, "2026-11-01", 1.0)
        assertEquals("2026-10-26", state.weeklyActivity.first().date)
        assertEquals(1, state.weeklyActivity.last().count)
    }
}
