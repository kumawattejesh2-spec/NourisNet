import { Request, Response } from "express";
import { pollsService } from "../services/polls.service";

export async function getPollsOverview(_req: Request, res: Response) {
  const data = await pollsService.getOverview();
  res.json({ success: true, data });
}
