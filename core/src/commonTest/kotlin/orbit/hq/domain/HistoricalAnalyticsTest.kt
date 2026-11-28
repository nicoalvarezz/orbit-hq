package orbit.hq.domain

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue

class HistoricalAnalyticsTest {
    @Test
    fun parsesFormattedNumbersAndDurations() {
        assertEquals(1234.56, parseHistoricalValue("bank_account_balance_eur", "€1,234.56"))
        assertEquals(1234.56, parseHistoricalValue("bank_account_balance_eur", "1.234,56"))
        assertEquals(72.4, parseHistoricalValue("weight", "72.4 kg"))
        assertEquals(18.2, parseHistoricalValue("body_fat", "18.2%"))
        assertEquals(8_052.0, parseHistoricalValue("steps_walked", "8,052"))
        assertEquals(7.5, parseHistoricalValue("sleep_hours", "7h 30m"))
        assertEquals(7.5, parseHistoricalValue("sleep_hours", "7:30"))
        assertEquals(7.5, parseHistoricalValue("sleep_hours", "7.5"))
    }

    @Test
    fun treatsMissingAndInvalidValuesAsGaps() {
        assertNull(parseHistoricalValue("steps_walked", null))
        assertNull(parseHistoricalValue("steps_walked", ""))
        assertNull(parseHistoricalValue("steps_walked", "unknown"))
        assertNull(parseHistoricalValue("steps_walked", "not measured"))
        assertNull(parseHistoricalValue("sleep_hours", "7h 75m"))
    }

    @Test
    fun preservesCalendarGapsAndCalculatesDailyTotalSummary() {
        val notes = listOf(
            daily("2026-11-27", mapOf("pages_read" to "10")),
            daily("2026-11-28", mapOf("pages_read" to "unknown")),
            daily("2026-11-29", mapOf("pages_read" to "20")),
        )

        val result = HistoricalAnalyticsService().calculate(notes, "Daily", "2026-11-29", rangeDays = 3)
        val pages = result.series.single { it.id == "pages_read" }

        assertEquals(listOf(10.0, null, 20.0), pages.points.map(HistoricalPoint::value))
        assertEquals(2, pages.summary.observationCount)
        assertEquals(3, pages.summary.totalPointCount)
        assertEquals(30.0, pages.summary.total)
        assertEquals(15.0, pages.summary.average)
        assertEquals(10.0, pages.summary.absoluteChange)
        assertEquals(100.0, pages.summary.percentageChange)
    }

    @Test
    fun omitsLeadingDatesBeforeTheFirstAvailableDailyNote() {
        val result = HistoricalAnalyticsService().calculate(
            listOf(daily("2026-11-28", mapOf("steps_walked" to "1000"))),
            "Daily",
            "2026-11-29",
            rangeDays = 365,
        )

        val steps = result.series.single { it.id == "steps_walked" }
        assertEquals(listOf("2026-11-28", "2026-11-29"), steps.points.map(HistoricalPoint::date))
        assertEquals(listOf(1000.0, null), steps.points.map(HistoricalPoint::value))
    }

    @Test
    fun calculatesStandardRangeSummariesInKotlin() {
        val notes = (1..10).map { day ->
            daily("2026-11-${day.toString().padStart(2, '0')}", mapOf("steps_walked" to (day * 100).toString()))
        }
        val result = HistoricalAnalyticsService().calculate(notes, "Daily", "2026-11-10", rangeDays = 30)
        val steps = result.series.single { it.id == "steps_walked" }
        val sevenDays = steps.windows.single { it.days == 7 }.summary
        val thirtyDays = steps.windows.single { it.days == 30 }.summary

        assertEquals(7, sevenDays.observationCount)
        assertEquals(4_900.0, sevenDays.total)
        assertEquals(10, thirtyDays.observationCount)
        assertEquals(5_500.0, thirtyDays.total)
    }

    @Test
    fun readsLegacyAliasesWithoutChangingTheirMeaning() {
        val result = HistoricalAnalyticsService().calculate(
            listOf(daily("2026-11-29", mapOf("pages_read_last_night" to "12", "imc" to "24.1", "wight" to "72.5"))),
            "Daily",
            "2026-11-29",
            rangeDays = 1,
        )

        assertEquals(12.0, result.series.single { it.id == "pages_read" }.points.single().value)
        assertEquals(24.1, result.series.single { it.id == "bmi" }.points.single().value)
        assertEquals(72.5, result.series.single { it.id == "weight" }.points.single().value)
    }

    @Test
    fun calculatesNetWorthOnlyFromCompleteSnapshots() {
        val complete = mapOf(
            "bank_account_balance_eur" to "100",
            "vusa_value_eur" to "10",
            "vwce_value_eur" to "20",
            "btc_value_eur" to "30",
            "sol_value_eur" to "40",
            "bank_of_ireland_pension_eur" to "50",
            "zurich_pension_eur" to "50",
        )
        val incomplete = complete - "sol_value_eur"
        val result = HistoricalAnalyticsService().calculate(
            listOf(daily("2026-11-28", complete), daily("2026-11-29", incomplete)),
            "Daily",
            "2026-11-29",
            rangeDays = 2,
        )

        assertEquals(300.0, result.netWorth.points.first().netWorthEur)
        assertTrue(result.netWorth.points.first().complete)
        assertNull(result.netWorth.points.last().netWorthEur)
        assertEquals(false, result.netWorth.points.last().complete)
        assertEquals(1, result.netWorth.summary.observationCount)
    }

    @Test
    fun omitsPercentageChangeWhenPreviousValueIsZero() {
        val result = HistoricalAnalyticsService().calculate(
            listOf(
                daily("2026-11-28", mapOf("weight" to "0")),
                daily("2026-11-29", mapOf("weight" to "72")),
            ),
            "Daily",
            "2026-11-29",
            rangeDays = 2,
        )

        val summary = result.series.single { it.id == "weight" }.summary
        assertEquals(72.0, summary.absoluteChange)
        assertNull(summary.percentageChange)
    }

    private fun daily(date: String, frontmatter: Map<String, String>) = Note(
        path = "Daily/$date.md",
        basename = date,
        modified = 0.0,
        created = 0.0,
        frontmatter = frontmatter,
        tags = emptyList(),
        content = "",
    )
}
