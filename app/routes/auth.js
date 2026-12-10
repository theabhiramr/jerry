import express from "express";
import crypto from "crypto";
import { create, findByUsername } from "../model/users.js";
import * as sessions from "../model/sessions.js";
import * as sites from "../model/sites.js";
import * as auth from "../auth.js";
import { requireUser } from "../middleware/session.js";
import { cookieOptions, verifyLogin } from "../auth.js";

const isEmpty = (value) =>
	value == null || (typeof value === "string" && value.trim() === "");

export function authRouter() {
	const router = express.Router();

	let tokens = {};

	function validLoginBody(body) {
		if (!body.hasOwnProperty("username") || !body.hasOwnProperty("password")) {
			return false;
		}
		let { username, password } = body;
		return (
			typeof username === "string" &&
			typeof password === "string" &&
			username.length >= 1 &&
			username.length <= 25
		);
	}

	function generateToken() {
		return crypto.randomBytes(32).toString("hex");
	}

	router.post("/register", async (req, res) => {
		if (!validLoginBody(req.body)) {
			return res.status(400).json({ error: "Invalid request body" });
		}

		let { username, password, email } = req.body;

		let result;
		try {
			result = await findByUsername(req.db, username);
		} catch (error) {
			console.log(error);
			return res.status(500).json({ error: "Something went wrong" });
		}

		if (result.rows.length > 0) {
			return res.status(400).json({ error: "User already exists" });
		}

		let passwordHash;
		try {
			passwordHash = await auth.hashPassword(password);
		} catch (error) {
			console.log(error);
			return res.status(500).json({ error: "Something went wrong" });
		}

		try {
			result = await create(req.db, { username, email, passwordHash });
		} catch (error) {
			console.log(error);
			return res.status(500).json({ error: "Something went wrong" });
		}

		let token = generateToken();
		tokens[token] = result.rows[0].id;
		return res
			.cookie("token", token, cookieOptions)
			.status(200)
			.json({ message: "Success" });
	});

	router.post("/login", async (req, res) => {
		if (!validLoginBody(req.body)) {
			return res.status(400).json({ error: "Incorrect username or password" });
		}
		let { username, password } = req.body;

		let userId;
		try {
			userId = await verifyLogin(req.db, username, password);
		} catch (error) {
			console.log(error);
			return res.status(500).json({ error: "Something went wrong" });
		}

		if (!userId) {
			return res.status(400).json({ error: "Incorrect username or password" });
		}

		const token = await sessions.create(req.db, userId);
		return res
			.cookie("token", token, cookieOptions)
			.status(200)
			.json({ message: "Success" });
	});

	router.post("/logout", async (req, res) => {
		let { token } = req.cookies;
		if (!isEmpty(token)) {
			await sessions.remove(req.db, token);
		}
		return res
			.clearCookie("token", cookieOptions)
			.status(200)
			.json({ message: "Success" });
	});

	router.get("/me", requireUser, (req, res) => {
		res.json({ user: req.user });
	});

	router.get("/me/sites", requireUser, async (req, res) => {
		const _sites = await sites.selectSitesByOwnerId(req.db, req.user?.id);
		res.json({ user: req.user, sites: _sites.rows });
	});

	return router;
}
