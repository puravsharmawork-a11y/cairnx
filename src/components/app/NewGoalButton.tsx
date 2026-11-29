"use client";
import { useState } from "react";
import GoalDialog from "./GoalDialog";
import { btnPrimary } from "./ui";

export default function NewGoalButton({ today }: { today: string }) {
  const [open, setOpen] = useState(false);
  return <><button className={btnPrimary} onClick={() => setOpen(true)}>+ New goal</button>{open && <GoalDialog open onClose={() => setOpen(false)} today={today} />}</>;
}
