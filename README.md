# eilt dashboard

A full workspace dashboard in Next.js 16, React 19 and Tailwind 4: agents with a live thinking timeline, CRM, finance, helpdesk, whiteboards, workflows and 22 settings pages, all on one design system. Sample data and placeholder branding throughout.

```bash
pnpm install
pnpm dev   # http://localhost:3300
```

<table>
<tr><td align="center"><img src="docs/screens/agents.webp" width="260" alt="Agents"><br><sub>Agents</sub></td><td align="center"><img src="docs/screens/chat-thinking.webp" width="260" alt="Agent thinking"><br><sub>Agent thinking</sub></td><td align="center"><img src="docs/screens/chat-answer.webp" width="260" alt="Agent answer"><br><sub>Agent answer</sub></td></tr>
<tr><td align="center"><img src="docs/screens/dashboard.webp" width="260" alt="Dashboard"><br><sub>Dashboard</sub></td><td align="center"><img src="docs/screens/inbox.webp" width="260" alt="Inbox"><br><sub>Inbox</sub></td><td align="center"><img src="docs/screens/messages.webp" width="260" alt="Messages"><br><sub>Messages</sub></td></tr>
<tr><td align="center"><img src="docs/screens/emails.webp" width="260" alt="Emails"><br><sub>Emails</sub></td><td align="center"><img src="docs/screens/meetings.webp" width="260" alt="Meetings"><br><sub>Meetings</sub></td><td align="center"><img src="docs/screens/tasks.webp" width="260" alt="Tasks"><br><sub>Tasks</sub></td></tr>
<tr><td align="center"><img src="docs/screens/notes.webp" width="260" alt="Notes"><br><sub>Notes</sub></td><td align="center"><img src="docs/screens/whiteboards.webp" width="260" alt="Whiteboards"><br><sub>Whiteboards</sub></td><td align="center"><img src="docs/screens/whiteboard.webp" width="260" alt="Whiteboard canvas"><br><sub>Whiteboard canvas</sub></td></tr>
<tr><td align="center"><img src="docs/screens/leads.webp" width="260" alt="Leads"><br><sub>Leads</sub></td><td align="center"><img src="docs/screens/customers.webp" width="260" alt="Customers"><br><sub>Customers</sub></td><td align="center"><img src="docs/screens/quotes.webp" width="260" alt="Quotes"><br><sub>Quotes</sub></td></tr>
<tr><td align="center"><img src="docs/screens/contracts.webp" width="260" alt="Contracts"><br><sub>Contracts</sub></td><td align="center"><img src="docs/screens/network.webp" width="260" alt="Network"><br><sub>Network</sub></td><td align="center"><img src="docs/screens/helpdesk.webp" width="260" alt="Helpdesk"><br><sub>Helpdesk</sub></td></tr>
<tr><td align="center"><img src="docs/screens/documents.webp" width="260" alt="Documents"><br><sub>Documents</sub></td><td align="center"><img src="docs/screens/workflows.webp" width="260" alt="Workflows"><br><sub>Workflows</sub></td><td align="center"><img src="docs/screens/workflow.webp" width="260" alt="Workflow builder"><br><sub>Workflow builder</sub></td></tr>
<tr><td align="center"><img src="docs/screens/invoices.webp" width="260" alt="Invoices"><br><sub>Invoices</sub></td><td align="center"><img src="docs/screens/balances.webp" width="260" alt="Balances"><br><sub>Balances</sub></td><td align="center"><img src="docs/screens/transactions.webp" width="260" alt="Transactions"><br><sub>Transactions</sub></td></tr>
<tr><td align="center"><img src="docs/screens/apps.webp" width="260" alt="App Library"><br><sub>App Library</sub></td><td align="center"><img src="docs/screens/memory.webp" width="260" alt="Memory"><br><sub>Memory</sub></td><td align="center"><img src="docs/screens/settings.webp" width="260" alt="Settings"><br><sub>Settings</sub></td></tr>
<tr><td align="center"><img src="docs/screens/design-system.webp" width="260" alt="Design system"><br><sub>Design system</sub></td></tr>
</table>

Design tokens live in `src/app/globals.css` and `src/styles/`, the shared parts in `src/components/ui` and `src/components/overlay`, and every part is on show at `/system`.
