import { WorkflowBuilder } from "@/components/workflows/Builder";
import { NewWorkflow } from "@/components/workflows/NewWorkflow";
import "@/components/documents/documents.css";

// Drafts (WF-100…) live only in the session store, so any id is accepted here and the builder looks it up.
export default async function WorkflowPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id === "new") return <NewWorkflow />;
  return <WorkflowBuilder id={id} />;
}
