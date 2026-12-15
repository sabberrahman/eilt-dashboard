"use client";

import Link from "next/link";
import { BoardView } from "./BoardView";
import { useBoard } from "./store";

export function BoardPage({ id }: { id: string }) {
  const board = useBoard(id);
  if (!board)
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
        <span className="text-body text-textPrimary">This board doesn&apos;t exist</span>
        <Link href="/whiteboards" className="text-label text-textMuted underline-offset-2 hover:underline">
          Back to whiteboards
        </Link>
      </div>
    );
  return <BoardView key={board.id} board={board} />;
}
