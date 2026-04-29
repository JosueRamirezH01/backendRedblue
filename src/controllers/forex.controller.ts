import { Request, Response } from "express";
import { getPrices } from "../services/forex.service";
import { getAllDivisas } from "../services/divisas.service";

export class ForexController {

  getForexPrices = (_req: Request, res: Response) => {
    res.json(getPrices());
  };

  getForex = async (_req: Request, res: Response) => {
    try {
      console.log("🔄 [GET-DIVISAS] Fetching divisas");

      const divisas = await getAllDivisas();

      console.log("✅ [GET-DIVISAS] Total:", divisas.length);

      res.json({
        divisas,
        total: divisas.length,
      });

    } catch (error) {
      console.error("❌ [GET-DIVISAS] Error:", error);

      res.status(500).json({
        message: "Error interno del servidor",
      });
    }
  };
}