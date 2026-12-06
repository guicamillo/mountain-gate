import { getCanadianHolidays, getTuesdays, isCanadianHoliday } from "./date-builders";

function getGreenBinPickupDates(year: number): string[] {
  // Get all Tuesdays in the given year
  const tuesdays = getTuesdays(year);

  // Get all Canadian holidays in the given year
  const holidays = getCanadianHolidays(year);

  // Convert holidays to a Set for quick lookup
  const holidaySet = new Set(holidays.map(({ date, name }) => date.toLocaleDateString()));

  // Adjust pickup dates based on the holiday logic
  const pickupDates = tuesdays.map((tuesday) => {
    const tuesdayDate = new Date(`${tuesday}T00:00:00-08:00`);
    const mondayBefore = new Date(`${tuesday}T00:00:00-08:00`);
    mondayBefore.setDate(tuesdayDate.getDate() - 1); // Get the Monday before

    // Check if Monday before the Tuesday is a holiday
    if (holidaySet.has(mondayBefore.toLocaleDateString())) {
      // Push the pickup to Wednesday if Monday is a holiday
      const wednesdayDate = new Date(tuesdayDate);
      wednesdayDate.setDate(tuesdayDate.getDate() + 1);
      return wednesdayDate.toISOString().split("T")[0];
    }

    // Otherwise, keep it on Tuesday
    return tuesday;
  });

  return pickupDates;
}

function assignPickupDates(dates: string[], participants: string[]): Record<string, string> {
  const assignments: Record<string, string> = {};

  for (let i = 0; i < dates.length; i++) {
    const participant = participants[i % participants.length];
    assignments[dates[i]] = participant;
  }

  return assignments;
}

// export const year = new Date().getFullYear();
export const year = 2027;

export const tuesdays = getTuesdays(year);
export const canadianHolidays = getCanadianHolidays(year);

//will fix it later - the holiday offset logic isnt working properly
export const WrongGreenBinPickupDates = getGreenBinPickupDates(year);

// Dates from Burnaby's 2027 curbside collection calendar.
export const GreenBinPickupDates = [
  "2027-01-05",
  "2027-01-12",
  "2027-01-19",
  "2027-01-26",

  "2027-02-02",
  "2027-02-09",
  "2027-02-17",
  "2027-02-23",

  "2027-03-02",
  "2027-03-09",
  "2027-03-16",
  "2027-03-23",
  "2027-03-31",

  "2027-04-06",
  "2027-04-13",
  "2027-04-20",
  "2027-04-27",

  "2027-05-04",
  "2027-05-11",
  "2027-05-18",
  "2027-05-26",

  "2027-06-01",
  "2027-06-08",
  "2027-06-15",
  "2027-06-22",
  "2027-06-29",

  "2027-07-06",
  "2027-07-13",
  "2027-07-20",
  "2027-07-27",

  "2027-08-04",
  "2027-08-10",
  "2027-08-17",
  "2027-08-24",
  "2027-08-31",

  "2027-09-08",
  "2027-09-14",
  "2027-09-21",
  "2027-09-28",

  "2027-10-05",
  "2027-10-13",
  "2027-10-19",
  "2027-10-26",

  "2027-11-02",
  "2027-11-09",
  "2027-11-16",
  "2027-11-23",
  "2027-11-30",

  "2027-12-07",
  "2027-12-14",
  "2027-12-21",
  "2027-12-29",
];

export const GreenBinWashDates = new Set(
  GreenBinPickupDates.filter((date, index, dates) => date.slice(0, 7) !== dates[index - 1]?.slice(0, 7)),
);

export const Streets = ["Ridgemoor"] as const;

export const ParticipantsPerStreet: Record<(typeof Streets)[number], string[]> = {
  Ridgemoor: ["9120", "9130", "9140", "9150", "9155", "9145", "9135", "9125"],
};

export const SchedulePerStreet: Record<(typeof Streets)[number], Record<string, string>> = {
  Ridgemoor: assignPickupDates(GreenBinPickupDates, ParticipantsPerStreet.Ridgemoor),
};
