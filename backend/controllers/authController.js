import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { db } from '../config/db.js';
import { signToken } from '../middleware/auth.js';

export async function register(req, res) {
  try {
    const { name, email, password, role = 'candidate', organization } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    const usersCol = db.collection('users');
    const existing = usersCol.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ error: 'User with this email already exists.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const normalizedRole = role === 'recruiter' || role === 'admin' ? role : 'candidate';
    const newUser = {
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: normalizedRole,
      organization: organization || 'Personal',
      api_key: (normalizedRole === 'recruiter' || normalizedRole === 'admin')
        ? 'its_live_' + crypto.randomBytes(12).toString('hex')
        : null
    };

    const saved = usersCol.insertOne(newUser);
    const token = signToken(saved);

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: saved.id,
        name: saved.name,
        email: saved.email,
        role: saved.role,
        organization: saved.organization,
        api_key: saved.api_key
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = db.collection('users').findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const match = bcrypt.compareSync(password, user.password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        organization: user.organization,
        api_key: user.api_key
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function getProfile(req, res) {
  res.json({
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      organization: req.user.organization,
      api_key: req.user.api_key
    }
  });
}

export async function regenerateApiKey(req, res) {
  const newKey = 'its_live_' + crypto.randomBytes(12).toString('hex');
  const updated = db.collection('users').updateOne({ id: req.user.id }, { api_key: newKey });
  res.json({
    message: 'API Key regenerated successfully',
    api_key: newKey
  });
}
