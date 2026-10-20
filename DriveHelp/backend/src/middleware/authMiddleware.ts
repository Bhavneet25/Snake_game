import {Request, Response, NextFunction} from 'express';
import jwt from 'jsonwebtoken';
export interface AuthRequest extends Request {
    user?: {
        userId: string;
    };
}
const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({
            message: "No token provided"
        });
        return;
    }
      const token =
        authHeader.split(" ")[1];
        try {
            const decoded = jwt.verify(token as string,process.env.JWT_SECRET!) as {
                userId:string;
           };
            req.user ={
                userId: decoded.userId
            }
            next();
        } catch (error) {
              res.status(401).json({
            message: "Invalid token"
        });
        return;
        }
}
export default authMiddleware;