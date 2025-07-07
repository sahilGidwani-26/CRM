"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const app_1 = require("../app");
const authenticateToken = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) {
        res.status(401).send('Access denied');
        return;
    }
    jsonwebtoken_1.default.verify(token, app_1.SECRET_KEY, (err, user) => {
        if (err) {
            res.status(403).send('Invalid token');
            return;
        }
        req.user = user; // Should be type-safe with the extended Request type
        next();
    });
};
exports.authenticateToken = authenticateToken;
