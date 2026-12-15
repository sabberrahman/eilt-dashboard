// Settings › Email: integration switches, the connected mailbox, sending accounts and the signature.
export const ME = { name: "Jane Moore", email: "jane@locally.inc" };

export const POST_AS = [
  { value: "threads", label: "Threads in Messages" },
  { value: "notes", label: "Notes on the customer" },
];

export const VISIBILITY = [
  { value: "private", label: "Private" },
  { value: "team", label: "Share with team" },
  { value: "subjects", label: "Subject lines only" },
];

export const BCC_ADDRESS = "log+locally@in.poneglyph.app";

export const PROVIDERS = ["Google", "Microsoft", "Other provider (IMAP)"];

export const SIGNATURE = "Jane Moore\nHead of Revenue, Locally inc.\njane@locally.inc";

export const PREVIEW_LINE = "Hi Sarah, thanks for the quick reply!";
