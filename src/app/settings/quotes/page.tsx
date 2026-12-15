"use client";

import { useState } from "react";
import { SettingRow, SettingsScreen, SettingsSection } from "@/components/settings";
import { Switch } from "@/components/ui";
import { Select } from "@/components/overlay";
import { CommitInput, done, selectW } from "@/components/settings-b/bits";
import { QUOTE_NEXT, QUOTE_PREFIX, QUOTE_TERMS, VALID_FOR } from "@/data/settings-b-quotes";

export default function QuotesSettings() {
  const [prefix, setPrefix] = useState(QUOTE_PREFIX);
  const [valid, setValid] = useState("30");
  const [sign, setSign] = useState(true);
  const [terms, setTerms] = useState(QUOTE_TERMS);
  const [savedTerms, setSavedTerms] = useState(QUOTE_TERMS);

  return (
    <SettingsScreen
      title="Quotes"
      intro="How quotes are numbered, how long they stay valid and what customers agree to when they accept. Changes apply to new quotes; quotes already sent keep what they were sent with."
    >
      <SettingsSection id="setting-quote-numbers" title="Numbers and dates">
        <SettingRow id="quote-prefix" title="Number prefix" description={`New quotes are numbered ${prefix}-${QUOTE_NEXT}, ${prefix}-${QUOTE_NEXT + 1} and so on.`}>
          <CommitInput
            aria-label="Number prefix"
            maxLength={6}
            value={prefix}
            transform={(v) => v.toUpperCase().replace(/[^A-Z0-9]/g, "")}
            onCommit={(v) => {
              setPrefix(v);
              done(`New quotes start with ${v}`);
            }}
            className="h-control-lg w-full rounded-md border border-borderDark bg-appBg px-2.5 text-body text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted uppercase sm:w-[120px]"
          />
        </SettingRow>
        <SettingRow id="quote-validity" title="Valid for" description="How long a quote can be accepted after it's sent. You can change it on each quote.">
          <Select
            aria-label="Valid for"
            value={valid}
            options={VALID_FOR}
            onValueChange={(v) => {
              setValid(v);
              done(`Quotes are valid for ${v} days`);
            }}
            className={selectW("sm:w-[140px]")}
          />
        </SettingRow>
      </SettingsSection>

      <SettingsSection id="setting-quote-acceptance" title="Accepting">
        <SettingRow
          id="quote-signature"
          layout="inline"
          title="Ask for a signature"
          description="Customers type or draw their signature on the proposal page to accept. Turn off to accept with a single click."
        >
          <Switch
            label="Ask for a signature"
            checked={sign}
            onChange={(v) => {
              setSign(v);
              done(v ? "Customers sign to accept" : "Customers accept with one click");
            }}
          />
        </SettingRow>
        <SettingRow id="quote-terms" layout="stack" title="Terms" description="Printed at the end of every new quote, above the signature.">
          <textarea
            aria-label="Quote terms"
            rows={4}
            value={terms}
            onChange={(e) => setTerms(e.target.value)}
            onBlur={() => {
              if (terms.trim() !== savedTerms.trim()) {
                setSavedTerms(terms);
                done("Quote terms saved");
              }
            }}
            className="w-full resize-none rounded-md border border-borderDark bg-appBg p-2.5 text-body leading-6 text-textPrimary outline-none focus:border-textMuted"
          />
        </SettingRow>
      </SettingsSection>
    </SettingsScreen>
  );
}
