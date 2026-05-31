const express = require('express');
const dotenv = require('dotenv');

// Load env vars FIRST before internal modules are required!
dotenv.config();

const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const { connectDB } = require('./config/db');
const logger = require('./utils/logger');
const assignCorrelationId = require('./middleware/correlationMiddleware');
const errorHandler = require('./middleware/errorMiddleware');
const { startDeliverySyncTask } = require('./utils/deliverySync');

// Route files
const auth = require('./routes/authRoutes');
const categories = require('./routes/categoryRoutes');
const products = require('./routes/productRoutes');
const cart = require('./routes/cartRoutes');
const purchases = require('./routes/purchaseRoutes');
const orders = require('./routes/orderRoutes');
const payments = require('./routes/paymentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const shipmentRoutes = require('./routes/shipmentRoutes');
const otpRoutes = require('./routes/otpRoutes');
const warehouseRoutes = require('./routes/warehouseRoutes');


// Connect to database
connectDB();

const app = express();

// Assign Correlation ID first in the pipeline
app.use((req, res, next) => { console.log("Incoming:", req.method, req.url); next(); });
app.use(assignCorrelationId);

// Request Size Limits: Maximum JSON request body is 1MB
app.use(express.json({ limit: '1mb' }));

// Cookie parser
app.use(cookieParser());

// ─── CORS (must run BEFORE helmet & rate limiter) ────────────────────
// If helmet or the rate limiter rejects a request and CORS hasn't run yet,
// the browser blocks the response entirely — the frontend can't even read
// the error code. Placing CORS first ensures every response carries the
// Access-Control-Allow-Origin header.
const allowedOrigins = [
    process.env.FRONTEND_URL || 'http://localhost:8080',
    'http://localhost:3000',   // fallback local dev
    'http://localhost:8080',
    'http://localhost:8081',
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (mobile apps, curl, server-to-server)
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true // Required for HttpOnly refresh cookie
}));

// Security Headers
app.use(helmet());

// Gzip Compression
app.use(compression());

// Dev logging middleware
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Global rate limiting — TRD 12.2: 100 req / IP / 15 min safety net
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req, res) => process.env.USE_RATE_LIMIT === 'false',
    handler: (req, res) => {
        const resetTime = req.rateLimit.resetTime;
        const remainingSeconds = Math.ceil((resetTime.getTime() - Date.now()) / 1000);
        let timeString;
        if (remainingSeconds < 60) {
            timeString = `${remainingSeconds} seconds`;
        } else if (remainingSeconds < 3600) {
            timeString = `${Math.ceil(remainingSeconds / 60)} minutes`;
        } else {
            timeString = `${Math.ceil(remainingSeconds / 3600)} hours`;
        }

        res.status(429).json({
            success: false,
            errorCode: 'RATE_LIMIT_EXCEEDED',
            message: `Too many requests, please try again in ${timeString}`,
            correlationId: req.correlationId || null
        });
    }
});
app.use(limiter);

// Mount routers
app.use('/api/v1/auth', auth);
app.use('/api/v1/categories', categories);
app.use('/api/v1/products', products);
app.use('/api/v1/cart', cart);
app.use('/api/v1/purchases', purchases);
app.use('/api/v1/orders', orders);
app.use('/api/v1/payments', payments);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/upload', uploadRoutes);
app.use('/api/v1/delivery', deliveryRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/shipments', shipmentRoutes);
app.use('/api/v1/otps', otpRoutes);
app.use('/api/v1/warehouses', warehouseRoutes);


// Swagger documentation
const { swaggerUi, specs } = require('./config/swagger');
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(specs));

// Static folders
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({ success: true, message: 'Server is healthy' });
});

app.use(errorHandler);

// Export app for Supertest integration tests
module.exports = app;

// Only start the HTTP server when run directly (not when imported by tests)
if (require.main === module) {
    const PORT = process.env.PORT || 5001;
    const server = app.listen(PORT, () => {
        logger.info(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);

        // Start background delivery status sync (runs every 6 hours in prod, 1 hour in dev)
        const syncInterval = process.env.NODE_ENV === 'production' ? 6 * 60 * 60 * 1000 : 60 * 60 * 1000;
        startDeliverySyncTask(syncInterval);
    });

    // Handle unhandled promise rejections — TRD 13.6
    process.on('unhandledRejection', (err) => {
        console.error('CRITICAL UNHANDLED REJECTION:', err);
        logger.error(`UNHANDLED REJECTION: ${err.message}`, { stack: err.stack });
        // Force exit instead of hanging on server.close()
        process.exit(1);
    });

    // Handle uncaught exceptions — TRD 13.6
    process.on('uncaughtException', (err) => {
        logger.error(`UNCAUGHT EXCEPTION: ${err.message}`, { stack: err.stack });
        process.exit(1);
    });
}

