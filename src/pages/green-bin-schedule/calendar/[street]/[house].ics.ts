import type { APIRoute, GetStaticPaths } from "astro";
import {
  GreenBinWashDates,
  ParticipantsPerStreet,
  SchedulePerStreet,
  Streets,
} from "@utils/green-bin-schedule-builder";

export const getStaticPaths = (() =>
  Streets.flatMap((street) =>
    ParticipantsPerStreet[street].map((house) => ({
      params: { street, house },
      props: {
        dates: Object.entries(SchedulePerStreet[street])
          .filter(([, assignedHouse]) => assignedHouse === house)
          .map(([date]) => date),
      },
    })),
  )) satisfies GetStaticPaths;

type CalendarPath = ReturnType<typeof getStaticPaths>[number];

export const GET: APIRoute<CalendarPath["props"], CalendarPath["params"]> = ({ params, props }) => {
  const { street, house } = params;
  const { dates } = props;
  const timestamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  const events = dates.flatMap((date) => {
    const isWashDay = GreenBinWashDates.has(date);
    return [
      "BEGIN:VEVENT",
      `UID:green-bin-${date}-${street}-${house}@mountaingate.ca`,
      `DTSTAMP:${timestamp}`,
      `DTSTART;VALUE=DATE:${date.replaceAll("-", "")}`,
      isWashDay ? "SUMMARY:Green bin pickup (WASH)" : "SUMMARY:Green bin pickup",
      `LOCATION:${house} ${street} Place`,
      isWashDay
        ? "DESCRIPTION:Set out by 7:30 AM. Leave curbside all day for washing."
        : "DESCRIPTION:Set out by 7:30 AM. Bring in by 7:00 PM.",
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    ];
  });

  return new Response(
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Mountain Gate//Green Bin Schedule//EN",
      ...events,
      "END:VCALENDAR",
      "",
    ].join("\r\n"),
    {
      headers: { "Content-Type": "text/calendar; charset=utf-8" },
    },
  );
};
