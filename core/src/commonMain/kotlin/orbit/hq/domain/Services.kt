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
        val overdue = openTasks.filter { task ->
            task.dueDate?.let { it < today } == true ||
                task.scheduledDate?.let { it < today } == true
        }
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
                val reason = when {
                    task.dueDate?.let { it < today } == true -> "Task due ${task.dueDate}"
                    else -> "Task scheduled ${task.scheduledDate}"
                }
                add(AttentionItem("overdue-$index", task.text, reason, config.overdueWeight, task.sourcePath, "task"))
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
        val weeklyActivity = calendarDatesEnding(today, 7).map { date ->
            val content = dailyNotesByDate[date]?.content.orEmpty()
            ActivityDay(date, extractActivityLines(content).size)
        }
        val historicalAnalytics = HistoricalAnalyticsService().calculate(included, config.dailyFolder, today)

        return DashboardState(
            noteCount = included.size,
            todayPath = todayNote?.path,
            todayFocus = focus,
            metrics = listOf(
                Metric("open-tasks", "Open tasks", openTasks.size, "Unchecked tasks in ${config.taskFile}"),
                Metric("overdue", "Overdue", overdue.size, "Open tasks due or scheduled before $today"),
                Metric("projects", "Active projects", projects.count { it.status == "active" }, "Project notes whose status is active"),
                Metric("inbox", "Inbox", inboxNotes.size, "Notes in configured inboxes or marked resource_status: inbox"),
                Metric("completed", "Completed", completedTasks.size, "Checked tasks in ${config.taskFile}"),
            ),
            attention = attention,
            tasks = openTasks.sortedWith(compareBy<Task> { it.dueDate ?: it.scheduledDate ?: "9999-99-99" }.thenBy { it.text }),
            projects = projects,
            activity = activity,
            weeklyActivity = weeklyActivity,
            historicalAnalytics = historicalAnalytics,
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
