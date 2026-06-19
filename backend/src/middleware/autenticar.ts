import { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'

interface Usuario {
    usuario: string
}

export const autenticar = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) { // Token vázio, se não tiver token
        return res.status(401).json({
            message: "Token não fornecido."
        })
    }

    const ACCESS_SECRET = process.env.ACCESS_SECRET;

    if (!ACCESS_SECRET) {
        throw new Error('ACCESS_SECRET não configurada');
    }


    try {
        req.usuario = jwt.verify(token, ACCESS_SECRET)
        next() // próximo passo é ir ao servidor.
    } catch (error) {
        return res.status(401).json({
            message: "Token expirado ou inválido."
        })
    }
}