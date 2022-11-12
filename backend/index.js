const express = require("express");
var bodyParser = require("body-parser");
var cookieParser = require("cookie-parser");
var cors = require("cors");

const dotenv = require("dotenv");
dotenv.config({ path: __dirname + "/.env" });

const mongoose = require("mongoose");
mongoose.connect(
	process.env.MONGO_URL,
	{ useNewUrlParser: true, useUnifiedTopology: true },
	() => {
		console.log("Connected to MongoDB");
	}
);

const app = express();
app.use(bodyParser.json());
app.use(cookieParser());
app.use(cors());

//routes included with index.js file in each directory
const UserRoutes = require("./routes/user_routes")(express);
const PostRoutes = require("./routes/post_routes")(express);
app.use("/user", UserRoutes);
app.use("/post", PostRoutes);

const port = 3000;
app.listen(port, () => {
	console.log(`Listening on port ${port}`);
});