package orbit.hq.domain

import kotlinx.serialization.Serializable

@Serializable
data class Note(
    val path: String,
    val basename: String,
    val modified: Double,
    val created: Double,
    val frontmatter: Map<String, String>,
    val tags: List<String>,
    val content: String,
)

@Serializable
data class Task(
    val text: String,
    val completed: Boolean,
    val dueDate: String? = null,
    val scheduledDate: String? = null,
    val completedDate: String? = null,
    val sourcePath: String,
)

@Serializable
data class Project(
    val name: String,
    val path: String,
    val status: String,
    val dueDate: String? = null,
    val area: String? = null,
)

@Serializable
data class AttentionItem(
    val id: String,
    val title: String,
    val reason: String,
    val score: Int,
    val path: String,
    val kind: String,
)

@Serializable
data class ActivityItem(
    val label: String,
    val path: String,
    val modified: Double,
    val source: String,
)

@Serializable
data class ActivityDay(
    val date: String,
    val count: Int,
)

@Serializable
data class Metric(
    val id: String,
    val label: String,
    val value: Int,
    val description: String,
)

@Serializable
data class ConfigError(val field: String, val message: String)

@Serializable
data class DashboardState(
    val noteCount: Int = 0,
    val todayPath: String? = null,
    val todayFocus: String? = null,
    val metrics: List<Metric> = emptyList(),
    val attention: List<AttentionItem> = emptyList(),
    val tasks: List<Task> = emptyList(),
    val projects: List<Project> = emptyList(),
    val activity: List<ActivityItem> = emptyList(),
    val weeklyActivity: List<ActivityDay> = emptyList(),
    val configErrors: List<ConfigError> = emptyList(),
    val generatedAt: Double = 0.0,
)

data class OrbitConfig(
    val dailyFolder: String,
    val projectFolder: String,
    val taskFile: String,
    val inboxFolders: List<String>,
    val excludedFolders: List<String>,
    val agentLogFolders: List<String>,
    val overdueWeight: Int,
    val dueTodayWeight: Int,
    val inboxWeight: Int,
)
