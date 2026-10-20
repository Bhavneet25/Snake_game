import { Request,Response } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User";
import { registerSchema,loginSchema } from "../schemas/authSchema";
import generateToken from "../utils/generateToken";

export const registerUser = async (req:Request,res:Response): Promise<void> =>{
    const result = registerSchema.safeParse(req.body);
    if(!result.success){
        res.status(400).json({
                errors: result.error.issues
        })
        return;
    }
    const {name,email,password,branch,year} = result.data;
    const existinguser = await User.findOne({email});
    if(existinguser){
         res.status(400).json({
            message: "User already exists"
        });
        return;
    }
    const hashedpassword = await bcrypt.hash(password,10);
    const user= await User.create({
        name,email,password:hashedpassword,branch,year
    });
    res.status(201).json({
         id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(
            user._id.toString()
        )
    })
}
export const loginUser = async (req:Request,res:Response): Promise<void> =>{
    const result = loginSchema.safeParse(req.body);
    if(!result.success){
        res.status(400).json({
                errors: result.error.issues
        })
        return;
    }
     const {email,password} = result.data;
     const user = await User.findOne({email});
     if(!user){
        res.status(401).json({
            message: "Invalid Credentials"
        });
        return;
     }
     const isMatch = await bcrypt.compare(password,user.password);

    if (!isMatch) {

        res.status(401).json({
            message: "Invalid Credentials"
        });

        return;
    }
     res.status(200).json({
        id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(
            user._id.toString()
        )
    });
}
