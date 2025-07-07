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
exports.deleteCustomer = exports.updateCustomer = exports.addCustomer = exports.getCustomers = void 0;
const app_1 = require("../app");
const getCustomers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield app_1.pool.query('SELECT * FROM customers');
    res.json(result.rows);
});
exports.getCustomers = getCustomers;
const addCustomer = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, email, status } = req.body;
    yield app_1.pool.query('INSERT INTO customers (name, email, status) VALUES ($1, $2, $3)', [name, email, status]);
    res.status(201).send('Customer added');
});
exports.addCustomer = addCustomer;
const updateCustomer = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { name, email, status } = req.body;
    yield app_1.pool.query('UPDATE customers SET name = $1, email = $2, status = $3 WHERE id = $4', [name, email, status, id]);
    res.send('Customer updated');
});
exports.updateCustomer = updateCustomer;
const deleteCustomer = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    yield app_1.pool.query('DELETE FROM customers WHERE id = $1', [id]);
    res.send('Customer deleted');
});
exports.deleteCustomer = deleteCustomer;
