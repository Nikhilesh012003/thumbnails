import mongoose from "mongoose";

mongoose
  .connect("YOUR_URI_HERE")
  .then(() => console.log("Connected"))
  .catch((err) => console.log(err));
