import mongoose from "mongoose";

export const connectDb = async () : Promise<void>=>{
    try{
        await mongoose.connect(process.env.MONGO_URL as string);
        console.log("Connected to DB")
    }catch(err){
        console.log("Error in Db connection",err);
    }
}