const User = require("../../models/User.ts");
const bcrypt = require("bcrypt");

module.exports = function(router){
    router.post("/signup", createUser);
}
async function createUser(req,res){
	console.log(
		"New user signup " + req.body.displayName
	);
	const displayName = req.body.displayName;
	const handle = req.body.handle;
	const password = req.body.password;
	try {
		if (handle == null || password == null || displayName == null)
			throw "Incomplete credentials";
		console.log(password);
		const hashedPassword = await bcrypt.hash(password, 10);
		console.log("Successfully hashed password");
		await User.create({
			name: displayName,
			handle: handle,
			password: hashedPassword,
		});
		return res.status(200).json({ m: "Signup successful!" });
	} catch (err) {
		return res.status(400).json({ e: err });
	}
}