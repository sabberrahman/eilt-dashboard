import type { Metadata } from "next";
import { BOARDS, getBoard } from "@/data/whiteboards";
import { BoardPage } from "@/components/whiteboards/BoardPage";

export function generateStaticParams() {
  return BOARDS.map((b) => ({ id: b.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: `${getBoard(id)?.name ?? "Whiteboard"} · Poneglyph` };
}

// Boards made in this session (WB-1017 and on) live only in the client store, so unknown ids still render.
export default async function WhiteboardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BoardPage id={id} />;
}
