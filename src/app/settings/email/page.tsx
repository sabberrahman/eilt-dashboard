"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Copy, Mail, RefreshCw } from "lucide-react";
import { SettingRow, SettingsScreen, SettingsSection } from "@/components/settings";
import { Switch, cn } from "@/components/ui";
import { Select } from "@/components/overlay";
import { AppLogo } from "@/components/apps/AppLogo";
import { ChatArt } from "@/components/messages/ChatArt";
import { IconTile, SmallButton, done, selectW } from "@/components/settings-b/bits";
import { APPS } from "@/data/apps";
import { BCC_ADDRESS, ME, POST_AS, PREVIEW_LINE, PROVIDERS, SIGNATURE, VISIBILITY } from "@/data/settings-b-email";

const GOOGLE = APPS.find((a) => a.id === "google")!;
const clock = () => new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

function Integration() {
  const [enabled, setEnabled] = useState(true);
  const [postAs, setPostAs] = useState("threads");
  const [track, setTrack] = useState(false);
  return (
    <SettingsSection title="Email integration">
      <SettingRow id="email-enabled" layout="inline" title="Enable email integration" description="Send and receive email in this workspace.">
        <Switch label="Enable email integration" checked={enabled} onChange={setEnabled} />
      </SettingRow>
      <SettingRow id="replies-as" title="Post email replies as">
        <Select
          aria-label="Post email replies as"
          value={postAs}
          options={POST_AS}
          onValueChange={(v) => {
            setPostAs(v);
            done("Saved");
          }}
          className={selectW("sm:w-[220px]")}
        />
      </SettingRow>
      <SettingRow id="track-opens" layout="inline" title="Track opens" description="See when a customer opens an email you sent.">
        <Switch label="Track opens" checked={track} onChange={setTrack} />
      </SettingRow>
      <SettingRow id="bcc" title="Log any email with BCC" description="Add this address to emails sent from other tools and they're filed on the right customer.">
        <code className="rounded-md bg-panelBg px-2 py-1 text-caption text-textSecondary">{BCC_ADDRESS}</code>
        <button
          type="button"
          aria-label="Copy BCC address"
          onClick={() => {
            void navigator.clipboard?.writeText(BCC_ADDRESS).catch(() => {});
            done("Copied");
          }}
          className="flex size-control-lg items-center justify-center rounded-md hover:bg-panelBg"
        >
          <Copy className="size-4 text-textMuted" />
        </button>
      </SettingRow>
    </SettingsSection>
  );
}

function Mailbox() {
  const [connected, setConnected] = useState(true);
  const [who, setWho] = useState("team");
  return (
    <SettingsSection title="Your mailbox in Emails">
      <SettingRow id="mailbox" title="Connected mailbox" description="Your Gmail or Outlook, read and answered from the Emails page.">
        {connected ? (
          <>
            <span className="flex items-center gap-2 text-label text-textPrimary">
              <AppLogo app={GOOGLE} size="sm" />
              {ME.email}
            </span>
            <SmallButton
              onClick={() => {
                setConnected(false);
                done("Gmail disconnected");
              }}
            >
              Disconnect
            </SmallButton>
          </>
        ) : (
          <Link
            href="/emails"
            className="flex h-control items-center rounded-md border border-borderDark bg-appBg px-3 text-label text-textPrimary shadow-xs transition-colors hover:bg-panelBg"
          >
            Connect a mailbox
          </Link>
        )}
      </SettingRow>
      <SettingRow id="email-visibility" title="Who can see your synced emails" description="Teammates see emails with customers, never personal ones.">
        <Select
          aria-label="Who can see your synced emails"
          value={who}
          options={VISIBILITY}
          onValueChange={(v) => {
            setWho(v);
            done("Sharing updated");
          }}
          className={selectW("sm:w-[220px]")}
        />
      </SettingRow>
    </SettingsSection>
  );
}

type Account = { provider: string; synced: string };

function Accounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [picking, setPicking] = useState(false);
  const [connecting, setConnecting] = useState<string | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const connect = (provider: string) => {
    setConnecting(provider);
    timer.current = window.setTimeout(() => {
      setAccounts([{ provider: provider.replace(/ \(IMAP\)$/, ""), synced: clock() }]);
      setConnecting(null);
      setPicking(false);
      done(`${ME.email} connected`);
    }, 1500);
  };

  const linked = accounts.length > 0;
  return (
    <SettingsSection
      title="Email accounts"
      description={`Addresses that send the replies you write in Messages.${linked ? "" : " None linked yet."}`}
      action={linked && !picking ? <SmallButton onClick={() => setPicking(true)}>Add email</SmallButton> : undefined}
    >
      {accounts.map((a) => (
        <SettingRow key={a.provider} layout="inline" lead={<IconTile icon={Mail} />} title={ME.email} description={`${a.provider} · synced ${a.synced}`}>
          <button
            type="button"
            aria-label="Sync now"
            onClick={() => setAccounts((all) => all.map((x) => (x === a ? { ...x, synced: clock() } : x)))}
            className="flex size-control-lg items-center justify-center rounded-md hover:bg-panelBg"
          >
            <RefreshCw className="size-4 text-textMuted" />
          </button>
          <SmallButton
            onClick={() => {
              setAccounts((all) => all.filter((x) => x !== a));
              done(`${ME.email} disconnected`);
            }}
          >
            Disconnect
          </SmallButton>
        </SettingRow>
      ))}
      {(picking || !linked) && (
        <div className="px-4 py-6 md:px-5">
          {picking ? (
            <div className="mx-auto flex max-w-[360px] animate-fade flex-col gap-2">
              <span className="text-center text-label text-textSecondary">Connect {ME.email} with</span>
              {PROVIDERS.map((p) => (
                <button
                  key={p}
                  type="button"
                  disabled={connecting != null}
                  onClick={() => connect(p)}
                  className="flex h-control-lg items-center justify-center gap-2 rounded-md border border-borderDark bg-appBg text-label text-textPrimary transition-colors hover:bg-panelBg disabled:opacity-60"
                >
                  {connecting === p && <RefreshCw className="size-3.5 animate-spin text-textMuted" />}
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={connecting != null}
                onClick={() => setPicking(false)}
                className="h-control text-label text-textMuted hover:text-textSecondary"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex animate-fade-in flex-col items-center justify-center px-6 text-center whitespace-normal py-10">
              <div className="relative mb-6">
                <ChatArt />
              </div>
              <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">Send email to anyone outside Poneglyph</h2>
              <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">Replies update in real time. You can reply from here or from your normal email client.</p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setPicking(true)}
                  className="crm-focus flex h-control-lg items-center gap-1.5 rounded-md bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity hover:opacity-90"
                >
                  Add email
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </SettingsSection>
  );
}

function Signature() {
  const [sig, setSig] = useState(SIGNATURE);
  return (
    <SettingsSection title="Signature">
      <SettingRow id="signature" layout="stack" title="Email signature" description="Added under emails you and Rune send.">
        <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-2">
          <textarea
            aria-label="Email signature"
            value={sig}
            onChange={(e) => setSig(e.target.value)}
            className="w-full resize-none rounded-md border border-borderDark bg-appBg p-2.5 text-body text-textPrimary outline-none focus:border-textMuted"
          />
          <div className="flex flex-col gap-1 rounded-md border border-dashed border-borderDark p-3">
            <span className="text-caption text-textMuted">Preview</span>
            <p className="text-label text-textSecondary">{PREVIEW_LINE}</p>
            <p className={cn("mt-2 border-t border-borderDark pt-2 text-label whitespace-pre-line text-textMuted")}>{sig}</p>
          </div>
        </div>
      </SettingRow>
    </SettingsSection>
  );
}

export default function EmailSettings() {
  return (
    <SettingsScreen title="Email" intro="Send and receive customer email without leaving Poneglyph. Replies land in Messages and on the customer's timeline.">
      <Integration />
      <Mailbox />
      <Accounts />
      <Signature />
    </SettingsScreen>
  );
}
