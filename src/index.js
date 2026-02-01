import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

import { app } from "./app.js";   
import connectDb from "./db/index.js";

console.log("Mongo URI:", process.env.MONGODB_URI);

connectDb()
.then(() => {
    app.listen(process.env.PORT || 8000, () => {
        console.log(`Server running on port ${process.env.PORT || 8000}`);
    });
})
.catch((err) => {
    console.log("MongoDB connection failed ❌", err);
});
