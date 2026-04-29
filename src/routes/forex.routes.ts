import { Router } from "express";
import { ForexController  } from "../controllers/forex.controller";

const router = Router();
const forexController = new ForexController();

router.get("/prices", forexController.getForexPrices);
router.get("/divisas", forexController.getForex);

export default router;