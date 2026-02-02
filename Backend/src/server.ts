import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { connectDb } from './config/db.ts'
import { userModel } from './model/User.model.ts';
import { roleModel } from './model/Role.model.ts';
import { moduleModel } from './model/Module.model.ts';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

connectDb();

app.get('/', (req, res) => {
    res.send("Server is running");
});

app.listen(process.env.PORT, () => {
    console.log(`Server is running on port http://localhost:${process.env.PORT}`);
});
