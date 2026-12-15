"use client";

import { useState } from "react";
import { SettingsScreen, SettingsSection } from "@/components/settings";
import { StageList } from "@/components/settings-b/StageList";
import { CONTRACT_STAGES, type ContractStage } from "@/data/settings-b-stages";

export default function ContractStagesSettings() {
  const [stages, setStages] = useState(CONTRACT_STAGES);
  return (
    <SettingsScreen title="Contract stages" intro="The steps a contract moves through. Names and colours show in the Contracts tabs, status pills and ⌘K.">
      <SettingsSection
        title="Stages"
        description="Draft → Awaiting signature → Active → Expiring → Ended. The order is fixed so renewals and workflows keep working."
      >
        <StageList<ContractStage>
          id="stages"
          stages={stages}
          nameWidth="sm:w-[260px]"
          pillOnPhones
          onChange={(id, p) => setStages((all) => all.map((s) => (s.id === id ? { ...s, ...p } : s)))}
        />
      </SettingsSection>
    </SettingsScreen>
  );
}
