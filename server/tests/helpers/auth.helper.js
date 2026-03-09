/**
 * Auth Test Helper
 * Provides factory functions to create test users and generate valid JWT tokens.
 */
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User } = require('../../models');
const { faker } = require('@faker-js/faker');

/**
 * Create a user in the test database with a given role.
 * NOTE: password_hash here is the RAW password string.
 * The User model's beforeSave hook handles bcrypt hashing automatically.
 * @param {'customer'|'admin'|'delivery'} role
 * @param {object} overrides
 */
const createUser = async (role = 'customer', overrides = {}) => {
    return User.create({
        name: faker.person.fullName(),
        email: faker.internet.email().toLowerCase(),
        mobile: faker.string.numeric(10),
        password_hash: 'Test@1234', // beforeSave hook will bcrypt this
        role,
        is_active: true,
        ...overrides
    });
};

/**
 * Generate a valid access token for a user (bypasses full login flow in tests).
 */
const generateAccessToken = (user) => {
    return jwt.sign(
        { id: user.id, role: user.role, email: user.email },
        process.env.JWT_EXTRACT_SECRET,
        { expiresIn: '15m' }
    );
};

/**
 * Create a user and return both the user object and a ready auth header.
 */
const createUserWithToken = async (role = 'customer', overrides = {}) => {
    const user = await createUser(role, overrides);
    const token = generateAccessToken(user);
    return { user, token, authHeader: `Bearer ${token}` };
};

module.exports = { createUser, generateAccessToken, createUserWithToken };
