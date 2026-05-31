/**
 * Auth Test Helper
 * Provides factory functions to create test users and generate valid JWT tokens.
 */
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User, Role, UserStatus } = require('../../models');
const { faker } = require('@faker-js/faker');

const createUser = async (roleName = 'customer', overrides = {}) => {
    const role = await Role.findOne({ where: { role_name: roleName } });
    const status = await UserStatus.findOne({ where: { status_name: 'active' } });

    return User.create({
        name: faker.person.fullName(),
        email: faker.internet.email().toLowerCase(),
        mobile_number: faker.string.numeric(10),
        role_id: role.id,
        status_id: status.id,
        ...overrides
    });
};

const generateAccessToken = (user, roleName) => {
    return jwt.sign(
        { id: user.id, role: roleName, mobile: user.mobile_number },
        process.env.JWT_EXTRACT_SECRET,
        { expiresIn: '15m' }
    );
};

const createUserWithToken = async (roleName = 'customer', overrides = {}) => {
    const user = await createUser(roleName, overrides);
    const token = generateAccessToken(user, roleName);
    return { user, token, authHeader: `Bearer ${token}` };
};

module.exports = { createUser, generateAccessToken, createUserWithToken };
