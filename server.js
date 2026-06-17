const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const cors = require('cors');
const { Bank } = require('./models/bank');

const app = express();
const PORT = process.env.PORT || 3000;

const storagePath = path.join(__dirname, 'data', 'customers.json');
const bank = new Bank(storagePath);

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/create', (req, res) => {
  try {
    const { name, pin } = req.body;
    if (!name || !pin) return res.status(400).json({ error: 'Missing name or pin' });
    const acc = bank.createAccount({ name, pin });
    res.json({ id: acc.id, name: acc.name, balance: acc.balance });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/deposit', (req, res) => {
  try {
    const { id, pin, amount } = req.body;
    if (!bank.verify(id, pin)) return res.status(401).json({ error: 'Invalid credentials' });
    const acc = bank.deposit(id, amount);
    res.json({ id: acc.id, balance: acc.balance });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.post('/api/withdraw', (req, res) => {
  try {
    const { id, pin, amount } = req.body;
    if (!bank.verify(id, pin)) return res.status(401).json({ error: 'Invalid credentials' });
    const acc = bank.withdraw(id, amount);
    res.json({ id: acc.id, balance: acc.balance });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.post('/api/balance', (req, res) => {
  try {
    const { id, pin } = req.body;
    if (!bank.verify(id, pin)) return res.status(401).json({ error: 'Invalid credentials' });
    const balance = bank.getBalance(id);
    res.json({ id, balance });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.get('/api/accounts', (req, res) => {
  res.json(bank.listAccounts());
});

app.listen(PORT, () => console.log(`Bank app running on http://localhost:${PORT}`));
