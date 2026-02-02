import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { connectDb } from './config/db.ts'
import { userModel } from './models/users.model.ts';
import { roleModel } from './models/role.model.ts';
import { moduleModel } from './models/module.model.ts';

dotenv.config();

connectDb();
const app = express();
app.use(cors());



app.use(express.json());

app.get('/',(req , res )=>{
    res.send("Sever is running")
})

app.listen(process.env.PORT,()=>{
    console.log(`server is running on port http://localhost:${process.env.PORT}`);
})
