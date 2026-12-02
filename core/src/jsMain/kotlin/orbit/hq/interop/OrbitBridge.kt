@file:OptIn(ExperimentalJsExport::class)

package orbit.hq.interop

import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.launch
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.js.Date
import orbit.hq.domain.DataIssue
import orbit.hq.domain.DashboardService
import orbit.hq.domain.Note
import orbit.hq.domain.NoteContext
import orbit.hq.domain.OrbitConfig

@JsExport
class NoteInput(
    val path: String,
    val basename: String,
    val modified: Double,
    val frontmatterJson: String,
    val content: String,
    val relationshipsJson: String = "{}",
)

@JsExport
class ConfigInput(
    val dailyFolder: String,
    val projectFolder: String,
    val taskFile: String,
    val inboxFolders: Array<String>,
    val excludedFolders: Array<String>,
    val agentLogFolders: Array<String>,
    val overdueWeight: Int,
    val dueTodayWeight: Int,
    val inboxWeight: Int,
)

@JsExport
class OrbitDashboard(config: ConfigInput, today: String) {
    private val json = Json { ignoreUnknownKeys = true; encodeDefaults = true }
    private val scope: CoroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    private val notes = MutableStateFlow<Map<String, Note>>(emptyMap())
    private val configuration = MutableStateFlow(config.toDomain())
    private val currentDate = MutableStateFlow(today)
    private val service = DashboardService()
    private val subscriptions = mutableMapOf<Int, Job>()
    private var nextSubscription = 1

    private val state = combine(notes, configuration, currentDate) { indexedNotes, currentConfig, today ->
        service.calculate(indexedNotes.values, currentConfig, today, Date.now())
    }.distinctUntilChanged()

    fun replaceNotes(values: Array<NoteInput>) {
        notes.value = values.associate { it.path to it.toDomain(json) }
    }

    fun upsertNote(value: NoteInput) {
        notes.value += (value.path to value.toDomain(json))
    }

    fun removeNote(path: String) {
        notes.value -= path
    }

    fun updateConfig(value: ConfigInput) {
        configuration.value = value.toDomain()
    }

    fun updateDate(value: String) {
        currentDate.value = value
    }

    fun subscribe(callback: (String) -> Unit): Int {
        val id = nextSubscription++
        subscriptions[id] = scope.launch {
            state.collect { callback(json.encodeToString(it)) }
        }
        return id
    }

    fun unsubscribe(id: Int) {
        subscriptions.remove(id)?.cancel()
    }

    fun close() {
        subscriptions.values.forEach(Job::cancel)
        subscriptions.clear()
        scope.cancel()
    }
}

private fun ConfigInput.toDomain() = OrbitConfig(
    dailyFolder = dailyFolder,
    projectFolder = projectFolder,
    taskFile = taskFile,
    inboxFolders = inboxFolders.toList(),
    excludedFolders = excludedFolders.toList(),
    agentLogFolders = agentLogFolders.toList(),
    overdueWeight = overdueWeight,
    dueTodayWeight = dueTodayWeight,
    inboxWeight = inboxWeight,
)

private fun NoteInput.toDomain(json: Json): Note {
    val issues = mutableListOf<DataIssue>()
    val frontmatter = runCatching {
        val metadata = json.parseToJsonElement(frontmatterJson) as JsonObject
        metadata.mapNotNull { (key, value) ->
            (value as? JsonPrimitive)?.contentOrNull?.let { key to it }
        }.toMap()
    }.getOrElse {
        issues += DataIssue(path, "frontmatter", "Metadata must be a valid JSON object")
        emptyMap()
    }
    val context = runCatching {
        json.decodeFromString<NoteContext>(relationshipsJson)
    }.getOrDefault(NoteContext())
    return Note(path, basename, modified, frontmatter, content, context.copy(issues = context.issues + issues))
}
