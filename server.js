require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");

const PORT = process.env.PORT || 3000;

const databaseString = process.env.DATABASE_URL;
mongoose.connect(databaseString);

mongoose.connection.once('open', function(){
    console.log("Success: connect mongoose");
});

mongoose.connection.on('error', error => {
    console.log("Error: ", error);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});