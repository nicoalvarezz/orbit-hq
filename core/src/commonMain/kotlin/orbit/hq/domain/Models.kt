package orbit.hq.domain

import kotlinx.serialization.Serializable

@Serializable
data class Note(
    val path: String,
    val basename: String,
    val modified: Double,
    val frontmatter: Map<String, String>,
    val content: String,
    val context: NoteContext = NoteContext(),
)

@Serializable
data class DataIssue(
    val path: String,
    val field: String,
    val message: String,
)

@Serializable
data class NoteContext(
    val projectPaths: List<String> = emptyList(),
    val explicitProject: Boolean = false,
    val taskProjects: Map<String, List<String>> = emptyMap(),
    val issues: List<DataIssue> = emptyList(),
)

@Serializable
data class Task(
    val text: String,
    val completed: Boolean,
    val dueDate: String? = null,
    val scheduledDate: String? = null,
    val sourcePath: String,
    val sourceLine: Int,
    val projectPaths: List<String> = emptyList(),
)

@Serializable
data class Project(
    val name: String,
    val path: String,
    val status: String,
    val dueDate: String? = null,
    val area: String? = null,
    val taskCount: Int = 0,
    val completedTaskCount: Int = 0,
    val taskCompletion: Double? = null,
    val relatedNotes: List<String> = emptyList(),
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
enum class HistoricalMetricKind {
    SNAPSHOT,
    DAILY_TOTAL,
    MEASUREMENT,
}

@Serializable
data class HistoricalPoint(
    val date: String,
    val value: Double? = null,
    val path: String? = null,
)

@Serializable
data class HistoricalSummary(
    val observationCount: Int = 0,
    val totalPointCount: Int = 0,
    val latestValue: Double? = null,
    val latestDate: String? = null,
    val previousValue: Double? = null,
    val absoluteChange: Double? = null,
    val percentageChange: Double? = null,
    val average: Double? = null,
    val total: Double? = null,
    val minimum: Double? = null,
    val maximum: Double? = null,
    val sevenDayAverage: Double? = null,
)

@Serializable
data class HistoricalWindowSummary(
    val days: Int,
    val summary: HistoricalSummary,
)

@Serializable
data class HistoricalSeries(
    val id: String,
    val label: String,
    val unit: String,
    val group: String,
    val kind: HistoricalMetricKind,
    val points: List<HistoricalPoint>,
    val summary: HistoricalSummary,
    val windows: List<HistoricalWindowSummary> = emptyList(),
)

@Serializable
data class NetWorthPoint(
    val date: String,
    val bankBalanceEur: Double? = null,
    val investmentsEur: Double? = null,
    val pensionsEur: Double? = null,
    val netWorthEur: Double? = null,
    val complete: Boolean = false,
    val path: String? = null,
)

@Serializable
data class NetWorthSeries(
    val points: List<NetWorthPoint> = emptyList(),
    val summary: HistoricalSummary = HistoricalSummary(),
    val windows: List<HistoricalWindowSummary> = emptyList(),
)

@Serializable
data class HistoricalAnalyticsState(
    val windowStart: String? = null,
    val windowEnd: String? = null,
    val series: List<HistoricalSeries> = emptyList(),
    val netWorth: NetWorthSeries = NetWorthSeries(),
)

@Serializable
data class Metric(
    val id: String,
    val label: String,
    val value: Int?,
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
    val projects: List<Project> = emptyList(),
    val activity: List<ActivityItem> = emptyList(),
    val weeklyActivity: List<ActivityDay> = emptyList(),
    val historicalAnalytics: HistoricalAnalyticsState = HistoricalAnalyticsState(),
    val configErrors: List<ConfigError> = emptyList(),
    val dataIssues: List<DataIssue> = emptyList(),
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
