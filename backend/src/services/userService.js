const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, Prompt } = require('../models');

const httpError = (statusCode, message) => Object.assign(new Error(message), { statusCode });

exports.generateToken = (user) => {
    return jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );
};

// The role comes only from the database. The admin user is created by the seeder.
exports.login = async (phone, password) => {
    const user = await User.scope('withPassword').findOne({ where: { phone } });
    const passwordMatches = Boolean(user?.passwordHash) && await bcrypt.compare(password, user.passwordHash);
    // Same answer for an unknown phone and a wrong password.
    if (!passwordMatches) {
        throw httpError(401, 'Invalid phone or password');
    }
    return { user, token: exports.generateToken(user) };
};

//User registration
exports.register = async ({ name, phone, password }) => {
    const passwordHash = await bcrypt.hash(password, 10);
    try {
        const user = await User.create({ name, phone, passwordHash, role: 'user' });
        return { id: user.id, name: user.name, phone: user.phone, role: user.role };
    } catch (error) {
        // The unique index on phone decides, so two parallel requests cannot both succeed.
        if (error.name === 'SequelizeUniqueConstraintError') {
            throw httpError(409, 'User with this phone number already exists');
        }
        throw error;
    }
};

//Get user history
exports.getUserHistory = async (userId) => {
    const user = await User.findByPk(userId, {
        include: [{ model: Prompt, as: 'prompts' }]
    });
    // Check if user exists
    if (!user) {
        throw new Error('User not found');
    }
    return user.prompts;
}
//get all users for admin
exports.getAllUsersForAdmin = async () => {
    const users = await User.findAll({
        include: [{ model: Prompt, as: 'prompts' }]
    });
    if (!users || users.length === 0) {
        throw new Error('No users found');
    }
    return users;
}