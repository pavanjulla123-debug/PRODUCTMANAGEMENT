require('dotenv').config({
    path: require('path').join(__dirname, '.env')
});

const connectDB = require('./config/db');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

async function createOrUpdateUser(username, email, password, role) {
    if (!email || !password) {
        console.log(`${role}: Email or password missing. Skipped.`);
        return;
    }

    email = email.toLowerCase().trim();

    const hashedPassword = await bcrypt.hash(password, 12);

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        existingUser.username = username;
        existingUser.password = hashedPassword;
        existingUser.role = role;

        await existingUser.save();

        console.log(`${role}: Account updated successfully`);
    } else {
        await User.create({
            username,
            email,
            password: hashedPassword,
            role
        });

        console.log(`${role}: Account created successfully`);
    }
}

async function main() {
    try {
        await connectDB();

        // Create or update Admin
        await createOrUpdateUser(
            'Admin',
            process.env.ADMIN_EMAIL,
            process.env.ADMIN_PASSWORD,
            'admin'
        );

        // Create or update Staff
        await createOrUpdateUser(
            'Staff',
            process.env.STAFF_EMAIL,
            process.env.STAFF_PASSWORD,
            'staff'
        );

        // Create or update Manager
        await createOrUpdateUser(
            'Manager',
            process.env.MANAGER_EMAIL,
            process.env.MANAGER_PASSWORD,
            'manager'
        );

        console.log('All account operations completed.');

    } catch (error) {
        console.error('Error:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

main();