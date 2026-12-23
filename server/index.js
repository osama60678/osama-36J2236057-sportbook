
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import 'dotenv/config';
import bcrypt from 'bcrypt';

import UserModel from './models/Users.js';
import FacilityModel from './models/Facilities.js';
import BookingModel from './models/Bookings.js';

import {
    installAdmin,
    issueSession,
    serial,
    overlaps,
    Block,
    Review,
    validDate
} from './admin.js';

import { installFacilities } from './facilityAdmin.js';

import {
    validateRegistration,
    validateFacility,
    validateBooking
} from './validation.js';

const app = express();
const PORT = process.env.PORT || 3003;

// ==================== CORS ====================

const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:4000',
    'http://localhost:3000',
    'http://localhost:3004',

    // Existing frontend URLs
    'https://sportbook-uzgb.onrender.com',
    'https://sportbook-client.onrender.com',

    // Your actual deployed frontend
    'https://osama-36j2236057-sportbook-client.onrender.com',

    process.env.CLIENT_ORIGIN?.trim()
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        console.log('Blocked CORS origin:', origin);

        return callback(new Error('Not allowed by CORS'));
    },
    methods: [
        'GET',
        'POST',
        'PUT',
        'PATCH',
        'DELETE',
        'OPTIONS'
    ],
    allowedHeaders: [
        'Content-Type',
        'Authorization'
    ]
}));

// ==================== API PREFIX ====================

app.use((req, res, next) => {
    if (req.url === '/api') {
        req.url = '/';
    } else if (req.url.startsWith('/api/')) {
        req.url = req.url.slice(4);
    }

    next();
});

// ==================== MIDDLEWARE ====================

app.use(
    ['/saveFacility', '/updateFacility'],
    express.json({ limit: '9mb' })
);

app.use(express.json());

// ==================== SERVER STATUS ====================

app.get('/', (req, res) => {
    res.send({
        message: 'SportBook Server is running',
        database: mongoose.connection.readyState === 1
            ? 'Connected'
            : 'Disconnected'
    });
});

// ==================== ADMIN ====================

installAdmin(app);

app.use(
    ['/saveFacility', '/updateFacility'],
    validateFacility
);

app.use('/saveBooking', validateBooking);

installFacilities(app);

// ==================== USERS ====================

app.get('/users', async (req, res) => {
    try {
        const users = await UserModel.find({}, '-password');

        res.send(users);
    } catch (error) {
        console.error('Get users error:', error);

        res.status(500).send({
            message: 'Unable to get users'
        });
    }
});

// ==================== LOGIN ====================

app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).send({
                message: 'Invalid credentials'
            });
        }

        const user = await UserModel.findOne({ email });

        if (!user) {
            return res.status(401).send({
                message: 'Invalid credentials'
            });
        }

        const match = await bcrypt.compare(
            password,
            user.password
        );

        if (!match) {
            return res.status(401).send({
                message: 'Invalid credentials'
            });
        }

        return issueSession(user, res);

    } catch (error) {
        console.error('Login error:', error);

        res.status(500).send({
            message: 'Login failed'
        });
    }
});

// ==================== REGISTRATION ====================

app.post('/register', validateRegistration, async (req, res) => {
    try {
        const {
            email,
            uname,
            password,
            profile,
            phone
        } = req.body;

        const user = await UserModel.findOne({ email });

        if (user) {
            return res.status(409).send({
                message: 'User already exists..'
            });
        }

        const hpass = await bcrypt.hash(password, 10);

        const newuser = new UserModel({
            email,
            password: hpass,
            uname,
            profile,
            phone
        });

        await newuser.save();

        res.send({
            message: 'User Registered'
        });

    } catch (error) {
        console.error('Registration error:', error);

        res.status(500).send({
            message: 'Error in Registration'
        });
    }
});

// ==================== GET FACILITIES ====================

app.get('/getfacilities', async (req, res) => {
    try {
        const facilities = await FacilityModel.find(
            {
                $or: [
                    { status: 'Active' },
                    { status: { $exists: false } }
                ]
            },
            '-photos'
        );

        res.send({ facilities });

    } catch (error) {
        console.error('Get facilities error:', error);

        res.status(500).send({
            message: 'Unable to get facilities'
        });
    }
});

// ==================== GET BOOKINGS ====================

app.get('/getBookings/:fid', async (req, res) => {
    try {
        const query = {
            facilityId: req.params.fid
        };

        const fields =
            'facilityId bookingDate startTime duration status';

        const bookings = [
            ...await BookingModel.find(query, fields),
            ...await Block.find(query, fields)
        ];

        res.send({
            bookings: bookings.filter(
                booking => booking.status !== 'Cancelled'
            )
        });

    } catch (error) {
        console.error('Get bookings error:', error);

        res.status(500).send({
            message: 'Unable to get bookings'
        });
    }
});

// ==================== TIME CONVERSION ====================

const timeToMinutes = (time) => {
    const parts = time.split(':');

    return Number(parts[0]) * 60 + Number(parts[1]);
};

// ==================== SAVE BOOKING ====================

app.post('/saveBooking', serial(async (req, res) => {
    try {
        const {
            facilityId,
            email,
            bookingDate,
            startTime,
            duration,
            numberOfPlayers
        } = req.body;

        if (
            !validDate(bookingDate, startTime) ||
            typeof facilityId !== 'string' ||
            !Number.isInteger(+numberOfPlayers) ||
            !Number.isFinite(+duration)
        ) {
            return res.status(400).send({
                message: 'Invalid details'
            });
        }

        const facility = await FacilityModel.findOne({
            _id: facilityId
        });

        if (!facility || facility.status !== 'Active') {
            return res.status(404).send({
                message: 'Facility not found'
            });
        }

        let start = timeToMinutes(startTime);

        const opening = timeToMinutes(facility.openingTime);

        let closing = timeToMinutes(facility.closingTime);

        if (closing < opening) {
            closing += 1440;

            if (start < opening) {
                start += 1440;
            }
        }

        const end = start + Number(duration) * 60;

        if (
            !(Number(duration) > 0) ||
            !(Number(numberOfPlayers) > 0)
        ) {
            return res.status(400).send({
                message: 'Invalid booking details'
            });
        }

        const bookingStart = new Date(
            bookingDate + 'T' + startTime + ':00+04:00'
        ).getTime();

        const bookingEnd =
            bookingStart + Number(duration) * 60 * 60000;

        if (!(bookingStart >= Date.now())) {
            return res.status(400).send({
                message: 'Invalid or past booking time'
            });
        }

        if (Number(numberOfPlayers) > facility.capacity) {
            return res.status(400).send({
                message: 'Number of players exceeds capacity'
            });
        }

        if (!(start >= opening && end <= closing)) {
            return res.status(400).send({
                message: 'Booking is outside opening hours'
            });
        }

        if (await overlaps(facilityId, bookingStart, bookingEnd)) {
            return res.status(409).send({
                message: 'Time blocked by administrator'
            });
        }

        const bookings = await BookingModel.find({
            facilityId
        });

        for (const booking of bookings) {
            const bookedStart = new Date(
                booking.bookingDate +
                'T' +
                booking.startTime +
                ':00+04:00'
            ).getTime();

            const bookedEnd =
                bookedStart + booking.duration * 60 * 60000;

            if (
                booking.status !== 'Cancelled' &&
                bookingStart < bookedEnd &&
                bookingEnd > bookedStart
            ) {
                return res.status(409).send({
                    message: 'This time is already booked'
                });
            }
        }

        const newbooking = new BookingModel({
            facilityId,
            email,
            bookingDate,
            startTime,
            duration,
            numberOfPlayers,
            totalPrice:
                Math.round(facility.price * duration * 1000) / 1000,
            paymentMethod: 'Cash'
        });

        await newbooking.save();

        res.send({
            booking: newbooking,
            message: 'Booking Confirmed'
        });

    } catch (error) {
        console.error('Booking error:', error);

        res.status(500).send({
            message: 'Unable to save booking'
        });
    }
}));

// ==================== MY BOOKINGS ====================

app.get('/getMyBookings/:email', async (req, res) => {
    try {
        const bookings = await BookingModel.find({
            email: req.params.email
        }).lean();

        const reviewed = new Set(
            await Review.distinct('bookingId', {
                email: req.params.email
            })
        );

        for (const booking of bookings) {
            booking.reviewed = reviewed.has(
                String(booking._id)
            );
        }

        res.send({ bookings });

    } catch (error) {
        console.error('My bookings error:', error);

        res.status(500).send({
            message: 'Unable to get your bookings'
        });
    }
});

// ==================== CANCEL BOOKING ====================

app.put('/cancelBooking', serial(async (req, res) => {
    try {
        const { _id, email } = req.body;

        const booking = await BookingModel.findOne({
            _id,
            email
        });

        if (!booking) {
            return res.status(404).send({
                message: 'Booking not found'
            });
        }

        if (booking.status === 'Cancelled') {
            return res.status(400).send({
                message: 'Booking already cancelled'
            });
        }

        const bookingStart = new Date(
            booking.bookingDate +
            'T' +
            booking.startTime +
            ':00+04:00'
        ).getTime();

        if (bookingStart <= Date.now()) {
            return res.status(400).send({
                message: 'Cannot cancel started or past bookings'
            });
        }

        booking.status = 'Cancelled';

        await booking.save();

        res.send({
            booking,
            message: 'Booking Cancelled'
        });

    } catch (error) {
        console.error('Cancel booking error:', error);

        res.status(500).send({
            message: 'Unable to cancel booking'
        });
    }
}));

// ==================== CHECK EMAIL ====================

app.post('/checkEmail', async (req, res) => {
    try {
        const { email } = req.body;

        const user = await UserModel.findOne({ email });

        if (user) {
            return res.send({
                message: 'Email found'
            });
        }

        res.status(404).send({
            message: 'Email not found'
        });

    } catch (error) {
        console.error('Check email error:', error);

        res.status(500).send({
            message: 'Unable to check email'
        });
    }
});

// ==================== RESET PASSWORD ====================

app.put('/resetPassword', async (req, res) => {
    try {
        const { email, password, cpassword } = req.body;

        const user = await UserModel.findOne({ email });

        if (!user) {
            return res.status(404).send({
                message: 'User not found'
            });
        }

        if (
            typeof password !== 'string' ||
            password.length < 8
        ) {
            return res.status(400).send({
                message: 'Password must contain at least 8 characters'
            });
        }

        if (password !== cpassword) {
            return res.status(400).send({
                message: 'Passwords do not match'
            });
        }

        user.password = await bcrypt.hash(password, 10);

        await user.save();

        res.send({
            message: 'Password updated successfully'
        });

    } catch (error) {
        console.error('Reset password error:', error);

        res.status(500).send({
            message: 'Unable to reset password'
        });
    }
});

// ==================== NOT FOUND ====================

app.use((req, res) => {
    res.status(404).send({
        message: 'Route not found',
        path: req.originalUrl
    });
});

// ==================== ERROR HANDLER ====================

app.use((error, req, res, next) => {
    console.error('Server error:', error.message);

    if (error.message === 'Not allowed by CORS') {
        return res.status(403).send({
            message: 'Origin not allowed by CORS'
        });
    }

    res.status(500).send({
        message: 'Internal server error'
    });
});

// ==================== START SERVER ====================

async function startServer() {
    try {
        const mongoURI =
            process.env.MONGO_URI ||
            process.env.MONGODB_URI ||
            process.env.MONGO_URL;

        if (!mongoURI) {
            throw new Error(
                'MongoDB connection string is missing. Check server environment variables.'
            );
        }

        await mongoose.connect(mongoURI, {
            dbName: 'SportDB'
        });

        console.log(
            `MongoDB database "${mongoose.connection.name}" Connected!`
        );

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Startup failed:', error.message);

        process.exit(1);
    }
}

startServer();
