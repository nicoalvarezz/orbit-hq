package orbit.hq.domain

private val taskPattern = Regex("""^\s*-\s+\[([ xX])\]\s+(.+)$""")
private val duePattern = Regex("""📅\s*(\d{4}-\d{2}-\d{2})""")
private val scheduledPattern = Regex("""⏳\s*(\d{4}-\d{2}-\d{2})""")
private val tokenPattern = Regex("""\s+[➕📅⏳✅]\s*\d{4}-\d{2}-\d{2}.*$""")
private val isoDatePattern = Regex("""^\d{4}-\d{2}-\d{2}$""")

fun parseTasks(note: Note, projectPaths: Set<String> = emptySet()): List<Task> {
    val ancestors = mutableListOf<Pair<Int, List<String>>>()
    var fence: String? = null
    return note.content.lineSequence().mapIndexedNotNull { index, line ->
        val trimmed = line.trimStart()
        val currentFence = fence
        if (currentFence != null) {
            if (trimmed.length >= currentFence.length && trimmed.all { it == currentFence.first() }) fence = null
            return@mapIndexedNotNull null
        }
        val openingFence = Regex("""^\s{0,3}(`{3,}|~{3,}).*$""").find(line)
        if (openingFence != null) {
            fence = openingFence.groupValues[1]
            return@mapIndexedNotNull null
        }
        if (trimmed.startsWith('#')) ancestors.clear()
        val match = taskPattern.find(line) ?: return@mapIndexedNotNull null
        val indent = line.takeWhile(Char::isWhitespace).sumOf { if (it == '\t') 4 else 1 }
        while (ancestors.lastOrNull()?.first?.let { it >= indent } == true) {
            ancestors.removeAt(ancestors.lastIndex)
        }
        val explicit = note.context.taskProjects[index.toString()].orEmpty()
            .filter { it in projectPaths }
            .distinct()
        val projects = explicit.ifEmpty { ancestors.lastOrNull()?.second.orEmpty() }
        ancestors += indent to projects
        val raw = match.groupValues[2]
        Task(
            text = raw.replace(tokenPattern, "").trim(),
            completed = match.groupValues[1].equals("x", ignoreCase = true),
            dueDate = validCalendarDate(duePattern.find(raw)?.groupValues?.get(1)),
            scheduledDate = validCalendarDate(scheduledPattern.find(raw)?.groupValues?.get(1)),
            sourcePath = note.path,
            sourceLine = index + 1,
            projectPaths = projects,
        )
    }.toList()
}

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
        val taskNote = included.firstOrNull {
            it.path == config.taskFile && it.context.issues.none { issue -> issue.field == "content" }
        }
        val projectPaths = included.filter {
            it.path.startsWith("${config.projectFolder}/") && it.frontmatter["type"] == "project"
        }.map(Note::path).toSet()
        val tasks = taskNote?.let { parseTasks(it, projectPaths) }.orEmpty()
        val dataIssues = included.flatMap { it.context.issues }.toMutableList()
        if (taskNote == null) {
            dataIssues += DataIssue(config.taskFile, "taskFile", "Task source is unavailable; task metrics are unknown")
        }
        included.filter { it.path in projectPaths }.forEach { project ->
            if (project.frontmatter["status"] !in setOf("active", "paused", "completed")) {
                dataIssues += DataIssue(project.path, "status", "Expected active, paused or completed; status was not changed")
            }
            val due = project.frontmatter["due_date"]
            if (!due.isNullOrBlank() && validCalendarDate(due) == null) {
                dataIssues += DataIssue(project.path, "due_date", "Invalid project deadline; expected a real YYYY-MM-DD date")
            }
        }
        val taskLines = taskNote?.content?.lines().orEmpty()
        tasks.forEach { task ->
            val line = taskLines[task.sourceLine - 1]
            listOf("dueDate" to duePattern, "scheduledDate" to scheduledPattern).forEach { (field, pattern) ->
                val date = pattern.find(line)?.groupValues?.get(1)
                if (date != null && validCalendarDate(date) == null) {
                    dataIssues += DataIssue(task.sourcePath, field, "Invalid task date on line ${task.sourceLine}; date was ignored")
                }
            }
        }
        val noteProjects = included.associate { note ->
            val explicit = note.context.projectPaths.filter { it in projectPaths }.distinct()
            val linked = if (note.context.explicitProject) {
                explicit
            } else {
                val candidates = projectPaths.filter { projectPath ->
                    val folder = projectPath.substringBeforeLast('/')
                    folder != config.projectFolder && note.path != projectPath && note.path.startsWith("$folder/")
                }
                val nearest = candidates.maxOfOrNull { it.substringBeforeLast('/').length }
                candidates.filter { it.substringBeforeLast('/').length == nearest }.singleOrNull()?.let(::listOf).orEmpty()
            }
            note.path to linked
        }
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
                val projectTasks = tasks.filter { task -> it.path in task.projectPaths }
                Project(
                    name = it.basename,
                    path = it.path,
                    status = it.frontmatter["status"] ?: "unknown",
                    dueDate = validCalendarDate(it.frontmatter["due_date"]),
                    area = it.frontmatter["area"]?.ifBlank { null },
                    taskCount = projectTasks.size,
                    completedTaskCount = projectTasks.count(Task::completed),
                    taskCompletion = projectTasks.takeIf(List<Task>::isNotEmpty)
                        ?.let { recorded -> recorded.count(Task::completed).toDouble() / recorded.size },
                    relatedNotes = included.filter { note ->
                        note.path !in projectPaths && it.path in noteProjects[note.path].orEmpty()
                    }.map(Note::path).sorted(),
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
                Metric("open-tasks", "Open tasks", taskNote?.let { openTasks.size }, "Unchecked tasks in ${config.taskFile}"),
                Metric("overdue", "Overdue", taskNote?.let { overdue.size }, "Open tasks due or scheduled before $today"),
                Metric("projects", "Active projects", projects.count { it.status == "active" }, "Project notes whose status is active"),
                Metric("inbox", "Inbox", inboxNotes.size, "Notes in configured inboxes or marked resource_status: inbox"),
                Metric("completed", "Completed", taskNote?.let { completedTasks.size }, "Checked tasks in ${config.taskFile}"),
            ),
            attention = attention,
            projects = projects,
            activity = activity,
            weeklyActivity = weeklyActivity,
            historicalAnalytics = historicalAnalytics,
            configErrors = configErrors,
            dataIssues = dataIssues.distinct()
                .sortedWith(compareBy<DataIssue> { it.path }.thenBy { it.field }.thenBy { it.message }),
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
