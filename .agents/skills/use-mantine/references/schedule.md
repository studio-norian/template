# Schedule and Resource Calendars

Sources: [setup](upstream/schedule-getting-started.md), [event contracts](upstream/schedule-events-data.md),
[recurrence](upstream/schedule-recurring-events.md), [Schedule](upstream/schedule-schedule.md),
[ResourcesSchedule](upstream/schedule-resources-schedule.md), and all views in
[schedule catalog](catalog.md#schedule).

Install compatible @mantine/schedule, @mantine/dates and dayjs. CSS order is core →
dates → schedule. The source contains an abbreviated initial CSS block; include
schedule/styles.css from its complete block. These components use container queries;
check target WebView support and container dimensions.

## Views

| Component | Use |
| --- | --- |
| Schedule | Integrated day/week/month/year navigation and view switching. |
| DayView, WeekView | Time-slot-based single/multiple days, all-day area and event interactions. |
| MonthView, YearView | Broader date overview and day/event navigation. |
| AgendaView | Vertical chronological event list. |
| MobileMonthView | Small-screen month-oriented presentation. |
| ResourcesDayView, ResourcesWeekView, ResourcesMonthView | Resource-specific lanes/columns with appropriate day/week/month layout. |
| ResourcesSchedule | Resource calendar wrapper with view switching. |

Read the chosen view's props; resource callback shapes differ from non-resource views.
Supply stable event/resource IDs and define navigation range, locale, working hours,
slot interval and edit permissions from domain requirements.

## Events and recurrence

ScheduleEventData has one-off, recurring-series and recurring-override shapes.
Base start/end accepts Date or `YYYY-MM-DD HH:mm:ss` strings in current docs; most
callback dates are strings. Keep timezone/instant interpretation explicit, especially
across DST. Typed custom payload data is available to renderers/callbacks.

A series uses recurrence.rrule, optional exdate and dtstart. An override uses
recurringEventId plus recurrenceId (the original occurrence datetime). Views expand
series for the visible range, exclude dates, replace matching overrides and merge
one-off events. recurrenceExpansionLimit bounds generated instances per series
(documented default 2000). expandRecurringEvents supports custom range processing.

Generated events expose recurringInstance metadata. Their eventId can be an occurrence
ID (`seriesId::recurrenceId`), not the source series ID. Decide “this occurrence” versus
“entire series” editing before persisting; never overwrite a series using a generated
occurrence ID by accident.

## Editing and persistence

- Enable drag/drop, resize or slot selection only when implemented by the feature.
- onEventDrop/onEventResize provide proposed newStart/newEnd; update the actual owner
  and persist through the real native/remote boundary. Display failure/revert behavior.
- onEventDragEnd also fires on cancellation, so it is not a save event.
- onTimeSlotClick/onAllDaySlotClick/onDayClick/onSlotDragEnd and external-drop payloads
  have different ranges; resource variants add resourceId.
- canDragEvent/canResizeEvent control interaction permission. Placement callbacks and
  preventEventOverlap validate candidate ranges; they run repeatedly and must be pure
  and cheap. onEventPlacementRejected can explain overlap or rejected placement.
- External dragging exposes DataTransfer types during drag; read actual transferred
  data at the allowed drop phase and validate it before creating an event.

Do not equate drag UI with durable scheduling or cross-user conflict control. Verify
boundary times, overlapping events, all-day/multi-day events, recurrence exclusions,
single-occurrence overrides, resource reassignment, cancelled drag, failed save and
small-window interaction. Provide a keyboard-accessible editing path besides dragging.
