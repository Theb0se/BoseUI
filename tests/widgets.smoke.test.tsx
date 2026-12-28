import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import React from "react";

import { BookingSlotCalendar } from "@/components/ui/BookingSlotCalendar";
import { DateRangePickerCard } from "@/components/ui/DateRangePickerCard";
import { DeepWorkTimer } from "@/components/ui/DeepWorkTimer";
import { OrganicPresenceCard } from "@/components/ui/OrganicPresenceCard";
import { QuartzDigitalClock } from "@/components/ui/QuartzDigitalClock";
import { SprintAgendaCard } from "@/components/ui/SprintAgendaCard";
import { StudioMusicPlayer } from "@/components/ui/StudioMusicPlayer";

const WIDGETS = [
  ["BookingSlotCalendar", BookingSlotCalendar],
  ["DateRangePickerCard", DateRangePickerCard],
  ["DeepWorkTimer", DeepWorkTimer],
  ["OrganicPresenceCard", OrganicPresenceCard],
  ["QuartzDigitalClock", QuartzDigitalClock],
  ["SprintAgendaCard", SprintAgendaCard],
  ["StudioMusicPlayer", StudioMusicPlayer],
] as const;

describe("Widgets Smoke Tests", () => {
  it.each(WIDGETS)("renders %s without throwing", (_name, Widget) => {
    const { container } = render(<Widget />);
    expect(container.firstChild).toBeTruthy();
  });
});
