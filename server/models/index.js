const { sequelize } = require('../config/db');
const User = require('./User');
const Address = require('./Address');
const OTP = require('./OTP');
const Category = require('./Category');
const Product = require('./Product');
const ProductImage = require('./ProductImage');
const ProductSpec = require('./ProductSpec');
const Cart = require('./Cart');
const CartItem = require('./CartItem');
const Order = require('./Order');
const OrderStatusHistory = require('./OrderStatusHistory');
const Payment = require('./Payment');
const InventoryLog = require('./InventoryLog');
const Purchase = require('./Purchase');
const PurchaseItem = require('./PurchaseItem');
const Review = require('./Review');
const AdminAuditLog = require('./AdminAuditLog');

// Relationships
User.hasMany(Address, { foreignKey: 'user_id' });
Address.belongsTo(User, { foreignKey: 'user_id' });

User.hasOne(Cart, { foreignKey: 'user_id' });
Cart.belongsTo(User, { foreignKey: 'user_id' });

Cart.hasMany(CartItem, { foreignKey: 'cart_id', as: 'items' });
CartItem.belongsTo(Cart, { foreignKey: 'cart_id' });

Product.hasMany(CartItem, { foreignKey: 'product_id' });
CartItem.belongsTo(Product, { foreignKey: 'product_id' });

Category.hasMany(Product, { foreignKey: 'category_id' });
Product.belongsTo(Category, { foreignKey: 'category_id' });

User.hasMany(Order, { foreignKey: 'user_id' });
Order.belongsTo(User, { foreignKey: 'user_id' });

Order.hasMany(OrderStatusHistory, { foreignKey: 'order_id' });
OrderStatusHistory.belongsTo(Order, { foreignKey: 'order_id' });

Order.hasOne(Payment, { foreignKey: 'order_id' });
Payment.belongsTo(Order, { foreignKey: 'order_id' });

Product.hasMany(InventoryLog, { foreignKey: 'product_id' });
InventoryLog.belongsTo(Product, { foreignKey: 'product_id' });

Purchase.hasMany(PurchaseItem, { foreignKey: 'purchase_id', as: 'items' });
PurchaseItem.belongsTo(Purchase, { foreignKey: 'purchase_id' });

Product.hasMany(PurchaseItem, { foreignKey: 'product_id' });
PurchaseItem.belongsTo(Product, { foreignKey: 'product_id' });

Product.hasMany(Review, { foreignKey: 'product_id', as: 'reviews' });
Review.belongsTo(Product, { foreignKey: 'product_id' });

User.hasMany(Review, { foreignKey: 'user_id' });
Review.belongsTo(User, { foreignKey: 'user_id' });

Product.hasMany(ProductImage, { foreignKey: 'product_id', as: 'images' });
ProductImage.belongsTo(Product, { foreignKey: 'product_id' });

Product.hasMany(ProductSpec, { foreignKey: 'product_id', as: 'specs' });
ProductSpec.belongsTo(Product, { foreignKey: 'product_id' });

module.exports = {
    sequelize,
    User,
    Address,
    OTP,
    Category,
    Product,
    ProductImage,
    ProductSpec,
    Cart,
    CartItem,
    Order,
    OrderStatusHistory,
    Payment,
    InventoryLog,
    Purchase,
    PurchaseItem,
    Review,
    AdminAuditLog
};
