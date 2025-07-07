"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTask = exports.updateTask = exports.addTask = exports.getTasks = void 0;
const app_1 = require("../app");
const getTasks = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield app_1.pool.query('SELECT * FROM tasks');
    res.json(result.rows);
});
exports.getTasks = getTasks;
const addTask = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { title, customer_id, status } = req.body;
    yield app_1.pool.query('INSERT INTO tasks (title, customer_id, status) VALUES ($1, $2, $3)', [title, customer_id, status]);
    res.status(201).send('Task added');
});
exports.addTask = addTask;
const updateTask = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { title, customer_id, status } = req.body;
    yield app_1.pool.query('UPDATE tasks SET title = $1, customer_id = $2, status = $3 WHERE id = $4', [title, customer_id, status, id]);
    res.send('Task updated');
});
exports.updateTask = updateTask;
const deleteTask = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    yield app_1.pool.query('DELETE FROM tasks WHERE id = $1', [id]);
    res.send('Task deleted');
});
exports.deleteTask = deleteTask;
