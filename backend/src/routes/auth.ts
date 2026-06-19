import { Router, Response, Request } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import dotenv from "dotenv"
dotenv.config()

export const router = Router();

interface Usuario {
    email: string,
    senha: string
}

interface Payload extends JwtPayload {
    id: string;
}

const accessToken = process.env.ACCESS_SECRET;
const refreshToken = process.env.REFRESH_SECRET;

if (!accessToken || !refreshToken) {
    throw new Error("ACCESS_SECRET ou REFRESH_SECRET não configuradas");
}

const ACCESS_SECRET: string = accessToken;
const REFRESH_SECRET: string = refreshToken;

// Nessa variavel substitui pela consulta do banco de dados quando utilizar dados reais
const refreshTokenValidate = new Set();

function gerarTokens(payload: object) {
    const accessToken = jwt.sign(payload, ACCESS_SECRET, {
        expiresIn: "10s",
    });

    const refreshToken = jwt.sign(payload, REFRESH_SECRET, {
        expiresIn: "10s",
    });

    refreshTokenValidate.add(refreshToken)

    return { accessToken, refreshToken };
}

// Rota de login -> http://localhost:3000/auth/login
router.post('/login', (
    req: Request,
    res: Response
) => {
    const { email, senha } = req.body as Usuario // Recebe ps dados pelo body, pela requisição, pelo cliente

    // O email e a senha são simulador 
    if (email !== "tiago@gmail.com" || senha !== "tiago123") {
        return res.status(401).json({
            message: "Credenciais invalidas."
        })
    }

    const { accessToken, refreshToken } = gerarTokens({ email })

    res.cookie('refreshToken', refreshToken, {
        httpOnly: true, // Protege de contra XSS
        secure: false, // Trocar para true quando for subir produção -> Se for falso recebe http, se for true recebe https
        sameSite: "strict", // Proteção
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 Dias em milisegundos
    })

    res.json({ accessToken })

    // Rota de login -> http://localhost:3000/auth/refresh
    router.post('/refresh', (
        req: Request,
        res: Response
    ) => {
        const refreshToken = req.cookies.refreshToken; // Pega o token do cookie chamado refreshToken

        if (!refreshToken) {
            return res.status(401).json({
                message: "Não há refresh token."
            })
        }

        if (!refreshTokenValidate.has(refreshToken)) {
            return res.status(401).json({
                message: "Refresh token inválido ou revogado"
            })
        }

        // payload = req.body
        // "...payload" = [email, senha]

        try {
            const { iat, exp, ...payload } = jwt.verify(refreshToken, REFRESH_SECRET) as Payload;
            const accessToken = jwt.sign(payload, ACCESS_SECRET, { expiresIn: "10s" })
            res.json({ accessToken })
        } catch (error) {
            return res.status(403).json({
                message: "Refresh token expirado ou inválido."
            })
        }   
    })

})