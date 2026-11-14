# Dates and Time Components

Sources: [setup](upstream/dates-getting-started.md) and all 21 pages in
[dates catalog](catalog.md#dates). Install compatible @mantine/dates plus dayjs;
import dates/styles.css after core/styles.css.

## Values and time zones

Current date components use date strings `YYYY-MM-DD` or date-time strings
`YYYY-MM-DD HH:mm:ss`, not the old v7 Date-value convention. Date strings carry no
timezone. A date-only birthday, local appointment time and UTC instant are different
domain values. Convert only at an explicit boundary; `new Date('YYYY-MM-DD')` parses
as UTC and can shift a displayed local date. Don't serialize local wall-clock data
with toISOString unless the domain explicitly calls for an instant conversion.

Read each component's null/multiple/range type. A date range may be partially selected;
two endpoints are not guaranteed until validation succeeds. Decide inclusivity,
min/max/excluded dates, clearing and whether same-day ranges are allowed.

## Complete component routing

| Components | Choose for |
| --- | --- |
| Calendar | Lower-level calendar display/custom day interactions, not automatic form selection. |
| DatePicker, DatePickerInput | Inline date selection versus labeled input/dropdown; single, multiple and range modes. |
| DateInput | Free-form typed date with parser and calendar assistance. |
| MaskedDateInput | Structured masked date fields; read segment navigation/format validation. |
| DateTimePicker, InlineDateTimePicker | Date plus time as input or inline composition; check range and time props. |
| MiniCalendar | Compact strip of days with navigation. |
| MonthPicker, MonthPickerInput | Month granularity, inline or input. |
| QuarterPicker, QuarterPickerInput | Quarter granularity, inline or input. |
| WeekPicker, WeekPickerInput | Week selection; first day/locale changes the visible week meaning. |
| YearPicker, YearPickerInput | Year granularity, inline or input. |
| TimeInput | Native time entry; browser UI and supported seconds behavior vary. |
| TimePicker | Custom time selection; choose 12/24-hour display and seconds deliberately. |
| TimeGrid | Predefined time options, suitable for available slots. |
| TimeValue | Read-only formatted time, not an editable field. |

## Locale, parsing and shared configuration

DatesProvider shares locale, firstDayOfWeek, weekendDays and consistentWeeks. Import
the corresponding dayjs locale module when relying on its locale formatting. In Next
App Router do this in a client module, not solely in a server-only layout. consistentWeeks
can avoid layout shifts by keeping six weeks visible.

DateInput custom parsing may require dayjs customParseFormat; extend once in the
appropriate shared client setup. Formatting callbacks can use Intl instead of locale
bundles, but do not remove dayjs as an internal dependency. When valueFormat becomes
a function, DateInput needs an explicit dateParser for typed formats.

Set meaningful labels, calendar navigation labels and clear-action labels. Use the
component's documented input/popover/modal props to compose in drawers or dialogs.
Keyboard traversal and invalid typed input need real interaction checks. Verify leap
days, locale month names, min/max boundaries, empty/partial ranges and domain timezone
conversion separately from formatting. Date pickers don't implement scheduling rules.
