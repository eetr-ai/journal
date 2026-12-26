"use client";

import ExportCard from "./export_card";
import ImportCard from "./import_card";
import SettingsSection from "@/features/profile/components/settings_section";
import type { Locale } from "@/i18n/config";
import type { TransferDictionary } from "@/i18n/en_transfer";

export interface DataSectionOptions {
  subject: string;
  agentKey: string | null;
  timezone: string;
  locale: Locale;
  t: TransferDictionary;
}

/** A person's journal, out as a file and in from another app. */
export default function DataSection(options: DataSectionOptions) {
  return (
    <SettingsSection title={options.t.title}>
      <ExportCard agentKey={options.agentKey} t={options.t} />
      <ImportCard {...options} />
    </SettingsSection>
  );
}
