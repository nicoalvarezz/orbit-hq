package orbit.hq.domain

internal data class CivilDate(val year: Int, val month: Int, val day: Int) {
    fun previous(): CivilDate {
        if (day > 1) return copy(day = day - 1)
        val previousMonth = if (month == 1) 12 else month - 1
        val previousYear = if (month == 1) year - 1 else year
        return CivilDate(previousYear, previousMonth, daysInMonth(previousYear, previousMonth))
    }

    override fun toString(): String =
        "${year.toString().padStart(4, '0')}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}"
}

internal fun calendarDatesEnding(today: String, count: Int): List<String> {
    if (count <= 0) return emptyList()
    val parts = today.split("-").mapNotNull(String::toIntOrNull)
    if (parts.size != 3) return listOf(today)
    var date = CivilDate(parts[0], parts[1], parts[2])
    return buildList {
        repeat(count) {
            add(date.toString())
            date = date.previous()
        }
    }.reversed()
}

internal fun validCalendarDate(value: String?): String? {
    if (value == null || !Regex("""^\d{4}-\d{2}-\d{2}$""").matches(value)) return null
    val parts = value.split("-").map(String::toInt)
    return value.takeIf {
        parts[0] > 0 &&
            parts[1] in 1..12 &&
            parts[2] in 1..daysInMonth(parts[0], parts[1])
    }
}

private fun daysInMonth(year: Int, month: Int): Int = when (month) {
    2 -> if (year % 400 == 0 || (year % 4 == 0 && year % 100 != 0)) 29 else 28
    4, 6, 9, 11 -> 30
    else -> 31
}
