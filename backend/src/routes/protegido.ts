import { Router, Request, Response } from "express";
import { autenticar } from "../middleware/autenticar";

export const authRouter = Router();

authRouter.get('/perfil', autenticar, (req: Request, res: Response) => {
    res.json({
        message: "Rota protegida com sucesso."
    })
})