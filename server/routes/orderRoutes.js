const express = require('express');
const {
    checkout,
    getAllOrders,
    getOrderById,
    getMyOrders,
    cancelOrder,
    getInvoice,
    updateOrderStatus,
    verifyPayment,
    getDeliveryETA
} = require('../controllers/orderController');

const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { checkoutSchema } = require('../validators/orderValidators');

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Order management system
 */

router.use(protect);

/**
 * @swagger
 * /api/v1/orders:
 *   get:
 *     summary: Get all orders (Admin only)
 *     description: Retrieve a list of all orders. Supports filtering by userId.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: integer
 *         description: Optional User ID to filter orders
 *     responses:
 *       200:
 *         description: Successfully retrieved orders
 */
router.route('/').get(authorize('admin'), getAllOrders);

/**
 * @swagger
 * /api/v1/orders/checkout:
 *   post:
 *     summary: Checkout Cart
 *     description: Proceed to checkout with the current user's cart items.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Order created successfully
 */
router.route('/checkout').post(validateRequest(checkoutSchema), checkout);

/**
 * @swagger
 * /api/v1/orders/verify-payment:
 *   post:
 *     summary: Verify Razorpay Payment
 *     description: Verify Razorpay payment signature and mark order as paid.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Payment verified successfully
 */
router.route('/verify-payment').post(verifyPayment);

/**
 * @swagger
 * /api/v1/orders/eta:
 *   get:
 *     summary: Get Delivery ETA
 *     description: Fetch estimated delivery days from Delhivery based on pincode.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: pincode
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successfully retrieved ETA
 */
router.route('/eta').get(getDeliveryETA);

/**
 * @swagger
 * /api/v1/orders/myorders:
 *   get:
 *     summary: Get My Orders
 *     description: Retrieve all orders for the authenticated user.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved user's orders
 */
router.route('/myorders').get(getMyOrders);

/**
 * @swagger
 * /api/v1/orders/{id}:
 *   get:
 *     summary: Get Order by ID
 *     description: Retrieve details of a specific order.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The order ID
 *     responses:
 *       200:
 *         description: Successfully retrieved order details
 */
router.route('/:id').get(getOrderById);

/**
 * @swagger
 * /api/v1/orders/{id}/invoice:
 *   get:
 *     summary: Download Order Invoice
 *     description: Generate and download a PDF invoice for the order.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The order ID
 *     responses:
 *       200:
 *         description: PDF content stream
 */
router.route('/:id/invoice').get(getInvoice);

/**
 * @swagger
 * /api/v1/orders/{id}/status:
 *   put:
 *     summary: Update Order Status
 *     description: Admin/Delivery role can update the status of the order.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The order ID
 *     responses:
 *       200:
 *         description: Order status updated
 */
router.route('/:id/status').put(authorize('admin', 'delivery'), updateOrderStatus);

/**
 * @swagger
 * /api/v1/orders/{id}/cancel:
 *   put:
 *     summary: Cancel Order
 *     description: Cancel an order if it has not been shipped yet.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The order ID
 *     responses:
 *       200:
 *         description: Order cancelled successfully
 */
router.route('/:id/cancel').put(cancelOrder);

module.exports = router;
