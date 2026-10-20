import jwt from "jsonwebtoken";
export default function generateToken(userId:string):string{
    return jwt.sign({userId},process.env.JWT_SECRET!,{expiresIn: "7d"});
}
  
