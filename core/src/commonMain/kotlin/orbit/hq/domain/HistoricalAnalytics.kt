package orbit.hq.domain

import kotlin.math.abs

private data class HistoricalMetricDefinition(
    val property: String,
    val label: String,
    val unit: String,
    val group: String,
    val kind: HistoricalMetricKind,
    val aliases: List<String> = emptyList(),
)

private val historicalMetricDefinitions = listOf(
    HistoricalMetricDefinition("bank_account_balance_eur", "Bank balance", "EUR", "finance", HistoricalMetricKind.SNAPSHOT),
    HistoricalMetricDefinition("vusa_quantity", "VUSA quantity", "units", "finance", HistoricalMetricKind.SNAPSHOT),
    HistoricalMetricDefinition("vusa_value_eur", "VUSA value", "EUR", "finance", HistoricalMetricKind.SNAPSHOT),
    HistoricalMetricDefinition("vwce_quantity", "VWCE quantity", "units", "finance", HistoricalMetricKind.SNAPSHOT),
    HistoricalMetricDefinition("vwce_value_eur", "VWCE value", "EUR", "finance", HistoricalMetricKind.SNAPSHOT),
    HistoricalMetricDefinition("btc_quantity", "Bitcoin quantity", "BTC", "finance", HistoricalMetricKind.SNAPSHOT),
    HistoricalMetricDefinition("btc_value_eur", "Bitcoin value", "EUR", "finance", HistoricalMetricKind.SNAPSHOT),
    HistoricalMetricDefinition("sol_quantity", "Solana quantity", "SOL", "finance", HistoricalMetricKind.SNAPSHOT),
    HistoricalMetricDefinition("sol_value_eur", "Solana value", "EUR", "finance", HistoricalMetricKind.SNAPSHOT),
    HistoricalMetricDefinition("bank_of_ireland_pension_eur", "Bank of Ireland pension", "EUR", "finance", HistoricalMetricKind.SNAPSHOT),
    HistoricalMetricDefinition("zurich_pension_eur", "Zurich pension", "EUR", "finance", HistoricalMetricKind.SNAPSHOT),
    HistoricalMetricDefinition("pages_read", "Pages read", "pages", "activity", HistoricalMetricKind.DAILY_TOTAL, listOf("pages_read_last_night")),
    HistoricalMetricDefinition("steps_walked", "Steps", "steps", "activity", HistoricalMetricKind.DAILY_TOTAL),
    HistoricalMetricDefinition("sleep_score", "Sleep score", "score", "health", HistoricalMetricKind.MEASUREMENT),
    HistoricalMetricDefinition("sleep_hours", "Sleep", "hours", "health", HistoricalMetricKind.MEASUREMENT),
    HistoricalMetricDefinition("weight", "Weight", "kg", "health", HistoricalMetricKind.MEASUREMENT, listOf("wight")),
    HistoricalMetricDefinition("bmi", "BMI", "index", "health", HistoricalMetricKind.MEASUREMENT, listOf("imc")),
    HistoricalMetricDefinition("body_fat", "Body fat", "%", "health", HistoricalMetricKind.MEASUREMENT),
)

private val investmentValueProperties = listOf("vusa_value_eur", "vwce_value_eur", "btc_value_eur", "sol_value_eur")
private val pensionValueProperties = listOf("bank_of_ireland_pension_eur", "zurich_pension_eur")
private val missingValues = setOf("", "unknown", "null", "nil", "n/a", "na", "-", "—")
private val standardWindows = listOf(7, 30, 90, 365)

class HistoricalAnalyticsService {
    fun calculate(
        notes: Collection<Note>,
        dailyFolder: String,
        today: String,
        rangeDays: Int = 365,
    ): HistoricalAnalyticsState {
        val candidateDates = calendarDatesEnding(today, rangeDays.coerceIn(1, 3_660))
        val notesByDate = notes.asSequence()
            .filter { note -> note.path.startsWith("${dailyFolder.trimEnd('/')}/") && isIsoDate(note.basename) }
            .associateBy(Note::basename)
        val earliestDate = notesByDate.keys
            .filter { it in candidateDates }
            .minOrNull()
        val dates = earliestDate?.let { first -> candidateDates.dropWhile { it < first } }.orEmpty()

        val series = historicalMetricDefinitions.map { definition ->
            val points = dates.map { date ->
                val note = notesByDate[date]
                HistoricalPoint(
                    date = date,
                    value = note?.let { parseMetricValue(definition, it.frontmatter) },
                    path = note?.path,
                )
            }
            HistoricalSeries(
                id = definition.property,
                label = definition.label,
                unit = definition.unit,
                group = definition.group,
                kind = definition.kind,
                points = points,
                summary = summarise(points, definition.kind == HistoricalMetricKind.DAILY_TOTAL),
                windows = windowSummaries(points, definition.kind == HistoricalMetricKind.DAILY_TOTAL),
            )
        }

        val netWorthPoints = dates.map { date ->
            val note = notesByDate[date]
            val bank = note?.frontmatter?.get("bank_account_balance_eur")?.let { parseHistoricalValue("bank_account_balance_eur", it) }
            val investments = note?.let { sumComplete(it.frontmatter, investmentValueProperties) }
            val pensions = note?.let { sumComplete(it.frontmatter, pensionValueProperties) }
            val netWorth = if (bank != null && investments != null && pensions != null) {
                bank + investments + pensions
            } else {
                null
            }
            NetWorthPoint(
                date = date,
                bankBalanceEur = bank,
                investmentsEur = investments,
                pensionsEur = pensions,
                netWorthEur = netWorth,
                complete = netWorth != null,
                path = note?.path,
            )
        }
        val netWorthSummary = summarise(
            netWorthPoints.map { HistoricalPoint(it.date, it.netWorthEur, it.path) },
            includeTotal = false,
        )
        val netWorthHistoricalPoints = netWorthPoints.map { HistoricalPoint(it.date, it.netWorthEur, it.path) }

        return HistoricalAnalyticsState(
            windowStart = dates.firstOrNull(),
            windowEnd = dates.lastOrNull(),
            series = series,
            netWorth = NetWorthSeries(
                points = netWorthPoints,
                summary = netWorthSummary,
                windows = windowSummaries(netWorthHistoricalPoints, includeTotal = false),
            ),
        )
    }
}

internal fun parseHistoricalValue(property: String, raw: String?): Double? {
    val text = raw?.trim().orEmpty()
    if (text.lowercase() in missingValues) return null
    val value = if (property == "sleep_hours") parseSleepHours(text) else parseFlexibleNumber(text)
    return value?.takeIf(Double::isFinite)
}

private fun parseMetricValue(definition: HistoricalMetricDefinition, frontmatter: Map<String, String>): Double? {
    val raw = frontmatter[definition.property]
        ?: definition.aliases.firstNotNullOfOrNull(frontmatter::get)
    return parseHistoricalValue(definition.property, raw)
}

private fun parseSleepHours(raw: String): Double? {
    val compact = raw.lowercase()
        .replace("hours", "h")
        .replace("hour", "h")
        .replace("hrs", "h")
        .replace("hr", "h")
        .replace("minutes", "m")
        .replace("minute", "m")
        .replace("mins", "m")
        .replace("min", "m")
        .replace(" ", "")

    if ('h' in compact) {
        val hours = parseFlexibleNumber(compact.substringBefore('h')) ?: return null
        val minuteText = compact.substringAfter('h').substringBefore('m')
        val minutes = if (minuteText.isBlank()) 0.0 else parseFlexibleNumber(minuteText) ?: return null
        if (minutes !in 0.0..<60.0) return null
        return hours + minutes / 60.0
    }

    if (compact.count { it == ':' } == 1) {
        val hours = compact.substringBefore(':').toDoubleOrNull() ?: return null
        val minutes = compact.substringAfter(':').toDoubleOrNull() ?: return null
        if (minutes !in 0.0..<60.0) return null
        return hours + minutes / 60.0
    }

    return parseFlexibleNumber(compact)
}

private fun parseFlexibleNumber(raw: String): Double? {
    val trimmed = raw.trim()
    val negativeParentheses = trimmed.startsWith("(") && trimmed.endsWith(")")
    var numeric = trimmed.filter { it.isDigit() || it == '.' || it == ',' || it == '-' || it == '+' }
    if (numeric.isBlank() || numeric == "-" || numeric == "+") return null

    numeric = when {
        '.' in numeric && ',' in numeric -> {
            if (numeric.lastIndexOf('.') > numeric.lastIndexOf(',')) {
                numeric.replace(",", "")
            } else {
                numeric.replace(".", "").replace(',', '.')
            }
        }
        ',' in numeric -> {
            val commaCount = numeric.count { it == ',' }
            val decimalDigits = numeric.substringAfterLast(',').length
            if (commaCount == 1 && decimalDigits in 1..2) numeric.replace(',', '.') else numeric.replace(",", "")
        }
        else -> numeric
    }

    val parsed = numeric.toDoubleOrNull() ?: return null
    return if (negativeParentheses) -abs(parsed) else parsed
}

private fun sumComplete(frontmatter: Map<String, String>, properties: List<String>): Double? {
    val values = properties.map { property -> parseHistoricalValue(property, frontmatter[property]) }
    return if (values.all { it != null }) values.filterNotNull().sum() else null
}

private fun summarise(points: List<HistoricalPoint>, includeTotal: Boolean): HistoricalSummary {
    val observations = points.mapNotNull { point -> point.value?.let { point.date to it } }
    val latest = observations.lastOrNull()
    val previous = observations.dropLast(1).lastOrNull()
    val absoluteChange = if (latest != null && previous != null) latest.second - previous.second else null
    val percentageChange = if (absoluteChange != null && previous != null && previous.second != 0.0) {
        absoluteChange / previous.second * 100.0
    } else {
        null
    }
    val values = observations.map(Pair<String, Double>::second)
    val sevenDayValues = points.takeLast(7).mapNotNull(HistoricalPoint::value)

    return HistoricalSummary(
        observationCount = observations.size,
        totalPointCount = points.size,
        latestValue = latest?.second,
        latestDate = latest?.first,
        previousValue = previous?.second,
        absoluteChange = absoluteChange,
        percentageChange = percentageChange,
        average = values.averageOrNull(),
        total = if (includeTotal && values.isNotEmpty()) values.sum() else null,
        minimum = values.minOrNull(),
        maximum = values.maxOrNull(),
        sevenDayAverage = sevenDayValues.averageOrNull(),
    )
}

private fun windowSummaries(points: List<HistoricalPoint>, includeTotal: Boolean): List<HistoricalWindowSummary> =
    standardWindows.map { days ->
        HistoricalWindowSummary(
            days = days,
            summary = summarise(points.takeLast(days), includeTotal),
        )
    }

private fun List<Double>.averageOrNull(): Double? = if (isEmpty()) null else average()

private fun isIsoDate(value: String): Boolean =
    value.length == 10 &&
        value[4] == '-' &&
        value[7] == '-' &&
        value.filterIndexed { index, _ -> index != 4 && index != 7 }.all(Char::isDigit)
