const { sequelize } = require('../config/db');

// Master Models
const Role = require('./Role');
const UserStatus = require('./UserStatus');
const ProductState = require('./ProductState');
const OrderStatus = require('./OrderStatus');
const PaymentStatus = require('./PaymentStatus');
const PaymentMethod = require('./PaymentMethod');
const Specification = require('./Specification');
const VariantType = require('./VariantType');
const OtpPurpose = require('./OtpPurpose');
const AddressType = require('./AddressType');
const InventoryChangeType = require('./InventoryChangeType');

// Core Models
const User = require('./User');
const OTP = require('./OTP');
const Address = require('./Address');

const Category = require('./Category');
const CategoryVariantType = require('./CategoryVariantType');
const VariantValue = require('./VariantValue');

const Product = require('./Product');
const ProductVariant = require('./ProductVariant');
const ProductVariantValue = require('./ProductVariantValue');
const ProductImage = require('./ProductImage');
const ProductSpecification = require('./ProductSpec');

const Warehouse = require('./Warehouse');
const Inventory = require('./Inventory');
const InventoryLog = require('./InventoryLog');

const Cart = require('./Cart');
const CartItem = require('./CartItem');

const Order = require('./Order');
const OrderItem = require('./OrderItem');
const OrderStatusHistory = require('./OrderStatusHistory');

const Payment = require('./Payment');
const Shipment = require('./Shipment');

const Review = require('./Review');
const Coupon = require('./Coupon');
const CouponUsage = require('./CouponUsage');
const AdminAuditLog = require('./AdminAuditLog');

// Define Relationships

// User & Auth
Role.hasMany(User, { foreignKey: 'role_id' });
User.belongsTo(Role, { foreignKey: 'role_id' });

UserStatus.hasMany(User, { foreignKey: 'status_id' });
User.belongsTo(UserStatus, { foreignKey: 'status_id' });

User.hasMany(OTP, { foreignKey: 'mobile_number', sourceKey: 'mobile_number' });
OTP.belongsTo(User, { foreignKey: 'mobile_number', targetKey: 'mobile_number' });

OtpPurpose.hasMany(OTP, { foreignKey: 'purpose_id' });
OTP.belongsTo(OtpPurpose, { foreignKey: 'purpose_id' });

// Addresses
User.hasMany(Address, { foreignKey: 'user_id' });
Address.belongsTo(User, { foreignKey: 'user_id' });

AddressType.hasMany(Address, { foreignKey: 'address_type_id', as: 'addresses' });
Address.belongsTo(AddressType, { foreignKey: 'address_type_id', as: 'type' });

// Categories
Category.hasMany(Category, { foreignKey: 'parent_id', as: 'subcategories' });
Category.belongsTo(Category, { foreignKey: 'parent_id', as: 'parent' });

Category.hasMany(CategoryVariantType, { foreignKey: 'category_id' });
CategoryVariantType.belongsTo(Category, { foreignKey: 'category_id' });

VariantType.hasMany(CategoryVariantType, { foreignKey: 'variant_type_id' });
CategoryVariantType.belongsTo(VariantType, { foreignKey: 'variant_type_id' });

// Variant Values
VariantType.hasMany(VariantValue, { foreignKey: 'variant_type_id' });
VariantValue.belongsTo(VariantType, { foreignKey: 'variant_type_id' });

// Products
Category.hasMany(Product, { foreignKey: 'category_id', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

ProductState.hasMany(Product, { foreignKey: 'state_id', as: 'products' });
Product.belongsTo(ProductState, { foreignKey: 'state_id', as: 'state' });

User.hasMany(Product, { foreignKey: 'created_by_id' });
Product.belongsTo(User, { foreignKey: 'created_by_id' });

// Product SKUs and Variants
Product.hasMany(ProductVariant, { foreignKey: 'product_id', as: 'variants' });
ProductVariant.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

ProductVariant.hasMany(ProductVariantValue, { foreignKey: 'variant_id' });
ProductVariantValue.belongsTo(ProductVariant, { foreignKey: 'variant_id' });

VariantValue.hasMany(ProductVariantValue, { foreignKey: 'variant_value_id' });
ProductVariantValue.belongsTo(VariantValue, { foreignKey: 'variant_value_id' });

// Product Images
Product.hasMany(ProductImage, { foreignKey: 'product_id', as: 'images' });
ProductImage.belongsTo(Product, { foreignKey: 'product_id' });

ProductVariant.hasMany(ProductImage, { foreignKey: 'variant_id', as: 'images' });
ProductImage.belongsTo(ProductVariant, { foreignKey: 'variant_id' });

// Product Specifications
Product.hasMany(ProductSpecification, { foreignKey: 'product_id', as: 'specifications' });
ProductSpecification.belongsTo(Product, { foreignKey: 'product_id' });

Specification.hasMany(ProductSpecification, { foreignKey: 'spec_id' });
ProductSpecification.belongsTo(Specification, { foreignKey: 'spec_id' });

// Inventory System
ProductVariant.hasMany(Inventory, { foreignKey: 'variant_id' });
Inventory.belongsTo(ProductVariant, { foreignKey: 'variant_id' });

Warehouse.hasMany(Inventory, { foreignKey: 'warehouse_id' });
Inventory.belongsTo(Warehouse, { foreignKey: 'warehouse_id' });

ProductVariant.hasMany(InventoryLog, { foreignKey: 'variant_id' });
InventoryLog.belongsTo(ProductVariant, { foreignKey: 'variant_id' });

Warehouse.hasMany(InventoryLog, { foreignKey: 'warehouse_id' });
InventoryLog.belongsTo(Warehouse, { foreignKey: 'warehouse_id' });

InventoryChangeType.hasMany(InventoryLog, { foreignKey: 'change_type_id' });
InventoryLog.belongsTo(InventoryChangeType, { foreignKey: 'change_type_id' });

Order.hasMany(InventoryLog, { foreignKey: 'order_id' });
InventoryLog.belongsTo(Order, { foreignKey: 'order_id' });

// Carts
User.hasOne(Cart, { foreignKey: 'user_id' });
Cart.belongsTo(User, { foreignKey: 'user_id' });

Cart.hasMany(CartItem, { foreignKey: 'cart_id', as: 'items' });
CartItem.belongsTo(Cart, { foreignKey: 'cart_id' });

ProductVariant.hasMany(CartItem, { foreignKey: 'variant_id', as: 'cart_items' });
CartItem.belongsTo(ProductVariant, { foreignKey: 'variant_id', as: 'variant' });

// Orders
User.hasMany(Order, { foreignKey: 'user_id' });
Order.belongsTo(User, { foreignKey: 'user_id' });

Address.hasMany(Order, { foreignKey: 'address_id' });
Order.belongsTo(Address, { foreignKey: 'address_id' });

OrderStatus.hasMany(Order, { foreignKey: 'status_id' });
Order.belongsTo(OrderStatus, { foreignKey: 'status_id' });

PaymentStatus.hasMany(Order, { foreignKey: 'payment_status_id' });
Order.belongsTo(PaymentStatus, { foreignKey: 'payment_status_id' });

// Order Items
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id' });

ProductVariant.hasMany(OrderItem, { foreignKey: 'variant_id' });
OrderItem.belongsTo(ProductVariant, { foreignKey: 'variant_id' });

// Order History
Order.hasMany(OrderStatusHistory, { foreignKey: 'order_id', as: 'history' });
OrderStatusHistory.belongsTo(Order, { foreignKey: 'order_id' });

OrderStatus.hasMany(OrderStatusHistory, { foreignKey: 'status_id' });
OrderStatusHistory.belongsTo(OrderStatus, { foreignKey: 'status_id' });

User.hasMany(OrderStatusHistory, { foreignKey: 'changed_by' });
OrderStatusHistory.belongsTo(User, { foreignKey: 'changed_by' });

// Payments & Shipments
Order.hasOne(Payment, { foreignKey: 'order_id' });
Payment.belongsTo(Order, { foreignKey: 'order_id' });

PaymentMethod.hasMany(Payment, { foreignKey: 'payment_method_id' });
Payment.belongsTo(PaymentMethod, { foreignKey: 'payment_method_id' });

PaymentStatus.hasMany(Payment, { foreignKey: 'payment_status_id' });
Payment.belongsTo(PaymentStatus, { foreignKey: 'payment_status_id' });

Order.hasOne(Shipment, { foreignKey: 'order_id' });
Shipment.belongsTo(Order, { foreignKey: 'order_id' });

// Reviews
User.hasMany(Review, { foreignKey: 'user_id' });
Review.belongsTo(User, { foreignKey: 'user_id' });

Product.hasMany(Review, { foreignKey: 'product_id', as: 'reviews' });
Review.belongsTo(Product, { foreignKey: 'product_id' });

// Coupons
Coupon.hasMany(CouponUsage, { foreignKey: 'coupon_id' });
CouponUsage.belongsTo(Coupon, { foreignKey: 'coupon_id' });

User.hasMany(CouponUsage, { foreignKey: 'user_id' });
CouponUsage.belongsTo(User, { foreignKey: 'user_id' });

Order.hasOne(CouponUsage, { foreignKey: 'order_id' });
CouponUsage.belongsTo(Order, { foreignKey: 'order_id' });

// Audit Logging
User.hasMany(AdminAuditLog, { foreignKey: 'admin_id' });
AdminAuditLog.belongsTo(User, { foreignKey: 'admin_id' });

module.exports = {
    sequelize,
    Role,
    UserStatus,
    ProductState,
    OrderStatus,
    PaymentStatus,
    PaymentMethod,
    Specification,
    VariantType,
    OtpPurpose,
    AddressType,
    InventoryChangeType,
    User,
    OTP,
    Address,
    Category,
    CategoryVariantType,
    VariantValue,
    Product,
    ProductVariant,
    ProductVariantValue,
    ProductImage,
    ProductSpecification,
    Warehouse,
    Inventory,
    InventoryLog,
    Cart,
    CartItem,
    Order,
    OrderItem,
    OrderStatusHistory,
    Payment,
    Shipment,
    Review,
    Coupon,
    CouponUsage,
    AdminAuditLog
};
