import type { Request, Response } from "express";

function getHome(req: Request, res: Response) {
  res.send("API root route reached");
}

export default { getHome };
