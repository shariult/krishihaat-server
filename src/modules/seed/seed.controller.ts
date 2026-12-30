import type { Request, Response } from "express";
import runSeed from "../../seeds/runSeed.js";

// stops two reset requests from running at the same time
let isSeeding = false;

async function reset(req: Request, res: Response) {
  if (isSeeding) {
    res.status(409).json({ message: "Seeding is already running" });
    return;
  }

  isSeeding = true;
  try {
    res.json(await runSeed(true));
  } finally {
    isSeeding = false;
  }
}

export default { reset };
