const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const jwtutils = require("jsonwebtoken");
const jwtInterceptor = require("./jwt-interceptor.js");
const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

const fs = require("fs");
const SESSION_FILE = "./sessions.json";

const users = [
	{
		email: "a@a.com",
		password: "root",
		admin: true,
	},
	{
		email: "b@b.com",
		password: "azerty",
		admin: false,
	},
	{
		email: "c@c.com",
		password: "qwerty",
		admin: false,
	},
];

let sessions = [];
if (fs.existsSync(SESSION_FILE)) {
	sessions = JSON.parse(fs.readFileSync(SESSION_FILE, "utf8"));
} else {
	// Session par défaut si le fichier n'existe pas encore
	sessions = [
		{
			nom: "DFS 24 - 26",
			createur: "a@a.com",
			produits: [2, 4, 7, 1],
			participants: [],
		},
		{
			nom: "2ème session",
			createur: "a@a.com",
			produits: [8, 3, 5, 9],
			participants: [],
		},
		{
			nom: "3ème session",
			createur: "a@a.com",
			produits: [10, 6, 2, 8],
			participants: [],
		},
	];
	fs.writeFileSync(SESSION_FILE, JSON.stringify(sessions, null, 2));
}

const produits = [
	{
		id: 1,
		nom: "KALLAX",
		prix: 69.99,
		url: "https://www.ikea.com/fr/fr/images/products/kallax-etagere-blanc__0644757_pe702939_s5.jpg",
	},
	{
		id: 2,
		nom: "EKET",
		prix: 15,
		url: "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcQBgUdyicj25xdK8F7A_paSm9HSjXhOQ5PyPLRHydjMSzcwJ9WyIQKQMWXsZVlDOuIlxs7sCdQ2BfVPgAX5Dgk8V8cJ_-N4Z0rxWrxeng6LLNoz_BLkeG-F",
	},
	{
		id: 3,
		nom: "LACK",
		prix: 16.99,
		url: "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcQCb0jwugKcGBRAHtOvM9kq9jfv7RKhYzADK9BGMWm-9GfwLogwDu2tdTY_uAL0yHbOGgqnLfpPeK_2stIFbiSEGbajA1sf5i_k09jiH4xEFqkCQG5qrWs8CQ",
	},
	{
		id: 4,
		nom: "LAGKAPTEN",
		prix: 239.97,
		url: "https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcQVe3GusymAn3x2jYl0N8Gv4uunsvncaDvRAwShsg2v2yIII8DrpT4d68h4CSIY13v2u3Pfp0PMJcW7u4RTIiDuhj-2mzz2-G9_aGMhka2CcbQMNnuYF7mM_Q",
	},
	{
		id: 5,
		nom: "RAKKESTAD",
		prix: 189,
		url: "https://www.ikea.com/fr/fr/images/products/rakkestad-armoire-3-portes-brun-noir__0823987_pe776018_s5.jpg?f=s",
	},
	{
		id: 6,
		nom: "BILLY",
		prix: 149.97,
		url: "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcSIm9cFEDZcu3Kebdfx_9DDPRcMamLLXOKMiFAR3a4kvVJ0vX9GG-mz_itM50IXF5hxuqrOwZso3_BX0DFpT-sUozD_OKYQz7K7gK_lAuDutGNspCFBUXXoaw",
	},
	{
		id: 7,
		nom: "GLOSTAD",
		prix: 149.0,
		url: "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcRKHZoVrHSMw-HWgHlB7fIQNCX4U-uWvLxqXEfWot08N_tgdn2lPBHYVT5xKJ_dWel7jVvKMTqSEX2N9-sDyMd2w-KMb9lsxu3KFQo2bZtgjnARbwzDe-OGZwU",
	},
	{
		id: 8,
		nom: "SONGESAND",
		prix: 149.0,
		url: "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcTYwMsWEfmg8tiOZuaSrayoEM_-TIdK6fMiqBgyNjemhovwVnTSCkKRLHOT5Ru9ba4Ul-hNpmeP4k0iJVkhacrpJN-0bJeCzKf-A_6NfmPC2K5agoraFgXbFFk",
	},
	{
		id: 9,
		nom: "MICKE",
		prix: 89.0,
		url: "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcQ6pu5qVk8e5-TtFGTfxUG0x2ZScSyQy81XTvUdU5hqolRPOPh63xOuXEAglM_aZEbSK7N6_Yr2j3mz68ImCFwRr4E2dDn5OqHtOmmJjN1Qy-74V1sczUZsEj4",
	},
	{
		id: 10,
		nom: "HUVUDSPELARE",
		prix: 59.99,
		url: "https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcR2p3niVeFfQfRHdM7v5OOl3_ExKAhm6gLvOW1j9Ng11RgvDok749EMFDX2L_WwRjJP38HcekVcFjZ2s07-_XD4RLUx-iwiUrBwbkZS5sWtwf20tBoUkfnd-vo",
	},
];

const saveToJson = () => {
    fs.writeFileSync(SESSION_FILE, JSON.stringify(sessions, null, 2));
}

app.post("/login", (req, res) => {
	const user = req.body;

	const foundUser = users.find(
		(u) => u.email === user.email && u.password === user.password,
	);

	if (foundUser) {
		const jwt = jwtutils.sign(
			{ sub: foundUser.email, admin: foundUser.admin },
			"azerty",
		);
		return res.json({ jwt });
	}

	res.status(401).send();
});

app.get("/sessions", jwtInterceptor, (req, res) => {
	res.json(sessions);
});

const getRandomProducts = (arr, n) => {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, n).map(p => p.id);
};

app.post("/session", jwtInterceptor, (req, res) => {
	const { nomSession } = req.body;

	if (!nomSession) {
		return res
			.status(400)
			.json({ message: "Le nom de la session est requis" });
	}

	const exists = sessions.find(
		(s) => s.nom.toLowerCase() === nomSession.toLowerCase(),
	);
	if (exists) {
		return res
			.status(409)
			.json({ message: "Une session avec ce nom existe déjà" });
	}

	const randomIds = getRandomProducts(produits, 4);

	const newSession = {
		nom: nomSession,
		createur: req.user.sub,
		produits: randomIds,
		participants: [],
	};

	sessions.push(newSession);
	saveToJson();
	res.status(201).json(newSession);
});

app.get("/produits", jwtInterceptor, (req, res) => {
    res.json(produits);
});

app.post("/session/:nom/repondre", jwtInterceptor, (req, res) => {
	const session = sessions.find((s) => s.nom === req.params.nom);
	if (session) {
		let participant = session.participants.find(
			(p) => p.utilisateur === req.user.sub,
		);

		if (participant) {
			participant.reponses = req.body.reponses;
			participant.score = req.body.score;
		} else {
			session.participants.push({
				utilisateur: req.user.sub,
				reponses: req.body.reponses,
				score: req.body.score,
			});
		}

		saveToJson();
		return res.json(session);
	}
	res.status(404).send();
});

app.listen(port, () => {
	console.log(`Server is running on http://localhost:${port}`);
});