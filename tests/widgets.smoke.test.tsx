import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import React from "react";

import { AirspaceFlightTile } from "@/components/ui/AirspaceFlightTile";
import { AzimuthCompass } from "@/components/ui/AzimuthCompass";
import { BookingSlotCalendar } from "@/components/ui/BookingSlotCalendar";
import { CircadianSleepGauge } from "@/components/ui/CircadianSleepGauge";
import { DateRangePickerCard } from "@/components/ui/DateRangePickerCard";
import { DayScheduleTile } from "@/components/ui/DayScheduleTile";
import { DeepWorkTimer } from "@/components/ui/DeepWorkTimer";
import { FieldMicModule } from "@/components/ui/FieldMicModule";
import { HeritageCalibreDial } from "@/components/ui/HeritageCalibreDial";
import { LumenBeamControl } from "@/components/ui/LumenBeamControl";
import { MicroMobilityPod } from "@/components/ui/MicroMobilityPod";
import { MinimalHorologyDial } from "@/components/ui/MinimalHorologyDial";
import { NetworkSignalTile } from "@/components/ui/NetworkSignalTile";
import { NeuralVoiceOrb } from "@/components/ui/NeuralVoiceOrb";
import { OrganicPresenceCard } from "@/components/ui/OrganicPresenceCard";
import { PowerCellModule } from "@/components/ui/PowerCellModule";
import { PulseTelemetryTile } from "@/components/ui/PulseTelemetryTile";
import { QuartzDigitalClock } from "@/components/ui/QuartzDigitalClock";
import { QuietModeSwitch } from "@/components/ui/QuietModeSwitch";
import { SplitChronograph } from "@/components/ui/SplitChronograph";
import { SprintAgendaCard } from "@/components/ui/SprintAgendaCard";
import { StudioMusicPlayer } from "@/components/ui/StudioMusicPlayer";
import { StudioTapeDeck } from "@/components/ui/StudioTapeDeck";
import { TransitDispatchTile } from "@/components/ui/TransitDispatchTile";
import { WirelessLinkModule } from "@/components/ui/WirelessLinkModule";
import { WorldTimeDial } from "@/components/ui/WorldTimeDial";

const WIDGETS = [
  ["AirspaceFlightTile", AirspaceFlightTile],
  ["AzimuthCompass", AzimuthCompass],
  ["BookingSlotCalendar", BookingSlotCalendar],
  ["CircadianSleepGauge", CircadianSleepGauge],
  ["DateRangePickerCard", DateRangePickerCard],
  ["DayScheduleTile", DayScheduleTile],
  ["DeepWorkTimer", DeepWorkTimer],
  ["FieldMicModule", FieldMicModule],
  ["HeritageCalibreDial", HeritageCalibreDial],
  ["LumenBeamControl", LumenBeamControl],
  ["MicroMobilityPod", MicroMobilityPod],
  ["MinimalHorologyDial", MinimalHorologyDial],
  ["NetworkSignalTile", NetworkSignalTile],
  ["NeuralVoiceOrb", NeuralVoiceOrb],
  ["OrganicPresenceCard", OrganicPresenceCard],
  ["PowerCellModule", PowerCellModule],
  ["PulseTelemetryTile", PulseTelemetryTile],
  ["QuartzDigitalClock", QuartzDigitalClock],
  ["QuietModeSwitch", QuietModeSwitch],
  ["SplitChronograph", SplitChronograph],
  ["SprintAgendaCard", SprintAgendaCard],
  ["StudioMusicPlayer", StudioMusicPlayer],
  ["StudioTapeDeck", StudioTapeDeck],
  ["TransitDispatchTile", TransitDispatchTile],
  ["WirelessLinkModule", WirelessLinkModule],
  ["WorldTimeDial", WorldTimeDial],
] as const;

describe("Widgets Smoke Tests", () => {
  it.each(WIDGETS)("renders %s without throwing", (_name, Widget) => {
    const { container } = render(<Widget />);
    expect(container.firstChild).toBeTruthy();
  });
});
