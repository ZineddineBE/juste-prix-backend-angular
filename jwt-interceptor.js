const jwtutils = require("jsonwebtoken");

const jwtInterceptor = (req, res, next) => {
	const token = req.headers["authorization"];

	if (!token) {
		return res.status(401).json({ message: "Token manquant" });
	}

	const jwt = token.split(" ")[1];

	try {
		const payload = jwtutils.verify(jwt, "azerty");
		req.user = payload;
		next();
	} catch {
		return res.status(401).json({ message: "Token invalide" });
	}
};
module.exports = jwtInterceptor;
