
require('dotenv').config({
    path: require('path').join(__dirname, '.env')
});

const connectDB = require('./config/db');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

async function checkUsers() {
    try {
        await connectDB();

        const accounts = [
            {
                role: 'admin',
                email: process.env.ADMIN_EMAIL,
                password: process.env.ADMIN_PASSWORD
            },
            {
                role: 'staff',
                email: process.env.STAFF_EMAIL,
                password: process.env.STAFF_PASSWORD
            },
            {
                role: 'manager',
                email: process.env.MANAGER_EMAIL,
                password: process.env.MANAGER_PASSWORD
            }
        ];

        for (const item of accounts) {
            if (!item.email || !item.password) {
                console.log(item.role + ': ENV variables missing');
                continue;
            }

            const user = await User.findOne({
                email: item.email.trim().toLowerCase()
            }).select('+password');

            if (!user) {
                console.log(item.role + ': USER NOT FOUND');
                continue;
            }

            const match = await bcrypt.compare(
                item.password,
                user.password
            );

            console.log(
                item.role + ':',
                'FOUND | Database role:', user.role,
                '| Password match:', match
            );
        }
    } catch (error) {
        console.log('ERROR:', error.message);
    } finally {
        await mongoose.disconnect();
    }
}

checkUsers();
