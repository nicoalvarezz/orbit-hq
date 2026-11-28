package orbit.hq.domain

private val taskPattern = Regex("""^\s*-\s+\[([ xX])\]\s+(.+)$""")
private val duePattern = Regex("""📅\s*(\d{4}-\d{2}-\d{2})""")
private val scheduledPattern = Regex("""⏳\s*(\d{4}-\d{2}-\d{2})""")
private val completedPattern = Regex("""✅\s*(\d{4}-\d{2}-\d{2})""")
private val tokenPattern = Regex("""\s+[➕📅⏳✅]\s*\d{4}-\d{2}-\d{2}.*$""")
private val isoDatePattern = Regex("""^\d{4}-\d{2}-\d{2}$""")

fun parseTasks(note: Note): List<Task> = note.content.lineSequence().mapNotNull { line ->
    val match = taskPattern.find(line) ?: return@mapNotNull null
    val raw = match.groupValues[2]
    Task(
        text = raw.replace(tokenPattern, "").trim(),
        completed = match.groupValues[1].equals("x", ignoreCase = true),
        dueDate = duePattern.find(raw)?.groupValues?.get(1),
        scheduledDate = scheduledPattern.find(raw)?.groupValues?.get(1),
        completedDate = completedPattern.find(raw)?.groupValues?.get(1),
        sourcePath = note.path,
    )
}.toList()

fun validateConfig(config: OrbitConfig): List<ConfigError> {
    val errors = mutableListOf<ConfigError>()
    fun checkPath(field: String, value: String) {
        if (value.isBlank()) errors += ConfigError(field, "Path cannot be blank")
        if (value.startsWith("/") || value.contains("..") || value.contains("\\")) {
            errors += ConfigError(field, "Path must be vault-relative and cannot contain '..' or backslashes")
        }
    }
    checkPath("dailyFolder", config.dailyFolder)
    checkPath("projectFolder", config.projectFolder)
    checkPath("taskFile", config.taskFile)
    config.inboxFolders.forEach { checkPath("inboxFolders", it) }
    config.excludedFolders.forEach { checkPath("excludedFolders", it) }
    if (config.overdueWeight !in 0..100) errors += ConfigError("overdueWeight", "Weight must be between 0 and 100")
    if (config.dueTodayWeight !in 0..100) errors += ConfigError("dueTodayWeight", "Weight must be between 0 and 100")
    if (config.inboxWeight !in 0..100) errors += ConfigError("inboxWeight", "Weight must be between 0 and 100")
    return errors.distinct()
}

class DashboardService {
    fun calculate(notes: Collection<Note>, config: OrbitConfig, today: String, now: Double): DashboardState {
        val configErrors = validateConfig(config)
        val included = notes.filterNot { note ->
            config.excludedFolders.any { excluded -> note.path == excluded || note.path.startsWith("$excluded/") }
        }
        val taskNote = included.firstOrNull { it.path == config.taskFile }
        val tasks = taskNote?.let(::parseTasks).orEmpty()
        val openTasks = tasks.filterNot(Task::completed)
        val completedTasks = tasks.filter(Task::completed)
        val overdue = openTasks.filter { it.dueDate != null && it.dueDate < today }
        val dueToday = openTasks.filter { it.dueDate == today || it.scheduledDate == today }
        val projects = included.asSequence()
            .filter { it.path.startsWith("${config.projectFolder}/") && it.frontmatter["type"] == "project" }
            .map {
                Project(
                    name = it.basename,
                    path = it.path,
                    status = it.frontmatter["status"] ?: "unknown",
                    dueDate = it.frontmatter["due_date"]?.ifBlank { null },
                    area = it.frontmatter["area"]?.ifBlank { null },
                )
            }
            .sortedWith(compareBy<Project> { it.status != "active" }.thenBy { it.name.lowercase() })
            .toList()
        val inboxNotes = included.filter { note ->
            note.frontmatter["resource_status"] == "inbox" ||
                config.inboxFolders.any { note.path == it || note.path.startsWith("$it/") }
        }
        val attention = buildList {
            overdue.forEachIndexed { index, task ->
                add(AttentionItem("overdue-$index", task.text, "Task due ${task.dueDate}", config.overdueWeight, task.sourcePath, "task"))
            }
            dueToday.filterNot { it in overdue }.forEachIndexed { index, task ->
                add(AttentionItem("today-$index", task.text, "Scheduled or due today", config.dueTodayWeight, task.sourcePath, "task"))
            }
            inboxNotes.forEach {
                add(AttentionItem("inbox-${it.path}", it.basename, "Resource is marked inbox", config.inboxWeight, it.path, "inbox"))
            }
            projects.filter { it.status == "active" && it.dueDate != null && it.dueDate < today }.forEach {
                add(AttentionItem("project-${it.path}", it.name, "Active project deadline was ${it.dueDate}", config.overdueWeight, it.path, "project"))
            }
        }.sortedWith(compareByDescending<AttentionItem> { it.score }.thenBy { it.title.lowercase() })

        val todayPath = "${
            config.dailyFolder.trimEnd('/')
        }/$today.md"
        val todayNote = included.firstOrNull { it.path == todayPath }
        val focus = todayNote?.content
            ?.substringAfter("## Focus", "")
            ?.substringBefore("\n## ", "")
            ?.lineSequence()
            ?.map(String::trim)
            ?.firstOrNull { it.startsWith("-") && it.substringAfter(":").isNotBlank() }
            ?.substringAfter(":")
            ?.trim()

        val activity = included.asSequence()
            .filter { it.path != config.taskFile }
            .sortedByDescending(Note::modified)
            .take(12)
            .map {
                val source = when {
                    config.agentLogFolders.any { folder -> it.path.startsWith(folder) } -> "agent"
                    it.path.startsWith("Machine/") -> "machine"
                    else -> "note"
                }
                ActivityItem(it.basename, it.path, it.modified, source)
            }.toList()
        val dailyNotesByDate = included.asSequence()
            .filter { it.path.startsWith("${config.dailyFolder}/") && isoDatePattern.matches(it.basename) }
            .associateBy(Note::basename)
        val weeklyActivity = previousDates(today, 7).reversed().map { date ->
            val content = dailyNotesByDate[date]?.content.orEmpty()
            ActivityDay(date, extractActivityLines(content).size)
        }

        return DashboardState(
            noteCount = included.size,
            todayPath = todayNote?.path,
            todayFocus = focus,
            metrics = listOf(
                Metric("open-tasks", "Open tasks", openTasks.size, "Unchecked tasks in ${config.taskFile}"),
                Metric("overdue", "Overdue", overdue.size, "Open tasks with due dates before $today"),
                Metric("projects", "Active projects", projects.count { it.status == "active" }, "Project notes whose status is active"),
                Metric("inbox", "Inbox", inboxNotes.size, "Notes in configured inboxes or marked resource_status: inbox"),
                Metric("completed", "Completed", completedTasks.size, "Checked tasks in ${config.taskFile}"),
            ),
            attention = attention,
            tasks = openTasks.sortedWith(compareBy<Task> { it.dueDate ?: it.scheduledDate ?: "9999-99-99" }.thenBy { it.text }),
            projects = projects,
            activity = activity,
            weeklyActivity = weeklyActivity,
            configErrors = configErrors,
            generatedAt = now,
        )
    }
}

fun extractActivityLines(content: String): List<String> {
    val section = content.substringAfter("## Activity", "").substringBefore("\n## ")
    return section.lineSequence().filter(::isActivityLine).toList()
}

private fun isActivityLine(line: String): Boolean {
    val value = line.trim()
    return value.length > 8 &&
        value.startsWith("- ") &&
        value[2].isDigit() && value[3].isDigit() &&
        value[4] == ':' &&
        value[5].isDigit() && value[6].isDigit() &&
        value[7].isWhitespace()
}

private data class CivilDate(val year: Int, val month: Int, val day: Int) {
    fun previous(): CivilDate {
        if (day > 1) return copy(day = day - 1)
        val previousMonth = if (month == 1) 12 else month - 1
        val previousYear = if (month == 1) year - 1 else year
        return CivilDate(previousYear, previousMonth, daysInMonth(previousYear, previousMonth))
    }

    override fun toString(): String =
        "${year.toString().padStart(4, '0')}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}"
}

private fun daysInMonth(year: Int, month: Int): Int = when (month) {
    2 -> if (year % 400 == 0 || (year % 4 == 0 && year % 100 != 0)) 29 else 28
    4, 6, 9, 11 -> 30
    else -> 31
}

private fun previousDates(today: String, count: Int): List<String> {
    val parts = today.split("-").mapNotNull(String::toIntOrNull)
    if (parts.size != 3) return listOf(today)
    var date = CivilDate(parts[0], parts[1], parts[2])
    return buildList {
        repeat(count) {
            add(date.toString())
            date = date.previous()
        }
    }
}
