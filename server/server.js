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

// Connect to database
connectDB();

const app = express();

// Assign Correlation ID first in the pipeline
app.use(assignCorrelationId);

// Security Headers (applied once)
app.use(helmet());

// Gzip Compression
app.use(compression());

// Request Size Limits: Maximum JSON request body is 1MB
app.use(express.json({ limit: '1mb' }));

// Cookie parser
app.use(cookieParser());

// Dev logging middleware
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}




// Global rate limiting — TRD 12.2: 100 req / IP / 15 min safety net
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            success: false,
            errorCode: 'RATE_LIMIT_EXCEEDED',
            message: `Too many requests, please try again in ${Math.ceil(req.rateLimit.resetTime / 1000)} seconds`,
            correlationId: req.correlationId || null
        });
    }
});
app.use(limiter);

// Enable CORS — TRD 14.2: restricted to FRONTEND_URL only in production
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true // Required for HttpOnly refresh cookie
}));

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
    const PORT = process.env.PORT || 5000;
    const server = app.listen(PORT, () => {
        logger.info(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });

    // Handle unhandled promise rejections — TRD 13.6
    process.on('unhandledRejection', (err) => {
        logger.error(`UNHANDLED REJECTION: ${err.message}`, { stack: err.stack });
        server.close(() => process.exit(1));
    });

    // Handle uncaught exceptions — TRD 13.6
    process.on('uncaughtException', (err) => {
        logger.error(`UNCAUGHT EXCEPTION: ${err.message}`, { stack: err.stack });
        process.exit(1);
    });
}

