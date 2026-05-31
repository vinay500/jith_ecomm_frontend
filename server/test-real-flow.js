require('dotenv').config({ path: __dirname + '/.env' });
const request = require('supertest');
const app = require('./server'); // Mounts express app without listening on a port
const { sequelize, User, Role, UserStatus, Product, ProductVariant, Inventory, OTP, Address, Cart, CartItem, Order, OrderStatus } = require('./models');

// Helper sleep
const delay = ms => new Promise(res => setTimeout(res, ms));

async function runE2E() {
    console.log("=== STARTING E2E FLOW TEST ===");
    try {
        await sequelize.authenticate();
        console.log("DB Connected.");

        const customerPhone = '9999000011';
        const adminPhone = '8888000022';
        
        let customerToken = '';
        let customerId = '';
        let adminToken = '';

        // --- STEP 1: USER LOGIN FLOW ---
        console.log("\n-> Step 1: User Login");
        let res = await request(app).post('/api/v1/auth/otp/request').send({ mobile: customerPhone });
        if (res.status !== 200) throw new Error(`OTP Request failed: ${JSON.stringify(res.body)}`);
        
        // Wait for OTP to be recorded. Since it's test env, OTP may be returned in body, else fetch from DB
        const customerOtpRec = await OTP.findOne({ where: { mobile_number: customerPhone }, order: [['created_at', 'DESC']] });
        if (!customerOtpRec || !customerOtpRec.otp_text) throw new Error("Could not fetch OTP from DB");

        res = await request(app).post('/api/v1/auth/otp/verify').send({ mobile: customerPhone, otp: customerOtpRec.otp_text });
        if (res.status !== 200) throw new Error(`OTP Verify failed: ${JSON.stringify(res.body)}`);
        
        customerToken = res.body.accessToken;
        customerId = res.body.user.id;
        console.log(`User logged in successfully! User ID: ${customerId}`);


        // --- STEP 2: ADMIN LOGIN FLOW ---
        console.log("\n-> Step 2: Admin Login");
        // Ensure user is admin
        let adminUserRec = await User.findOne({ where: { mobile_number: adminPhone } });
        const adminRole = await Role.findOne({ where: { role_name: 'admin' } });
        if (!adminRole) throw new Error('Admin role not found in DB');
        
        if (!adminUserRec) {
            const statusActive = await UserStatus.findOne({ where: { status_name: 'active' } });
            adminUserRec = await User.create({ mobile_number: adminPhone, role_id: adminRole.id, status_id: statusActive.id });
        } else {
            await User.update({ role_id: adminRole.id }, { where: { id: adminUserRec.id } });
            adminUserRec = await User.findByPk(adminUserRec.id);
        }

        res = await request(app).post('/api/v1/auth/otp/request').send({ mobile: adminPhone });
        const adminOtpRec = await OTP.findOne({ where: { mobile_number: adminPhone }, order: [['created_at', 'DESC']] });
        res = await request(app).post('/api/v1/auth/otp/verify').send({ mobile: adminPhone, otp: adminOtpRec.otp_text });
        adminToken = res.body.accessToken;
        console.log(`Admin logged in successfully! token preview: ${adminToken.substring(0,10)}...`);


        // --- STEP 3: CREATE DUMMY PRODUCT & ADD TO CART ---
        console.log("\n-> Step 3: Setup Product & Add to Cart");
        // We do this via raw sequelize to ensure stock exists
        const dummyProduct = await Product.create({ 
            name: 'Test Product E2E ' + Date.now(), 
            description: 'E2E Testing', 
            category_id: 1, 
            state_id: 1,
            brand_id: 1,
            created_by_id: adminUserRec.id
        });
        const dummyVariant = await ProductVariant.create({ 
            product_id: dummyProduct.id, 
            sku: 'E2E-SKU-' + Date.now(), 
            price: 50, 
            compare_at_price: 100 
        });
        await Inventory.create({ 
            variant_id: dummyVariant.id, 
            warehouse_id: 1, 
            available_quantity: 100 
        });

        // Add to Cart mapped to the user
        res = await request(app).post('/api/v1/cart')
            .set('Authorization', `Bearer ${customerToken}`)
            .send({ variant_id: dummyVariant.id, quantity: 1 });
        if (res.status !== 200 && res.status !== 201) throw new Error(`Add to cart failed: ${JSON.stringify(res.body)}`);
        console.log("Added item to cart. 200 OK");


        // --- STEP 4: PLACE ORDER ---
        console.log("\n-> Step 4: Checkout & Place Order");
        // 1. Add Address
        res = await request(app).post('/api/v1/auth/addresses')
            .set('Authorization', `Bearer ${customerToken}`)
            .send({
                fullName: "Test Customer",
                phone: "9999000011",
                pincode: "400001",
                city: "Mumbai",
                state: "Maharashtra",
                addressLine1: "Gateway of India",
                type: "home"
            });
        const addressId = res.body.data.id;

        res = await request(app).post('/api/v1/orders/checkout')
            .set('Authorization', `Bearer ${customerToken}`)
            .send({ address_id: addressId, payment_method_name: 'COD' }); // Using COD to bypass Razorpay signature validation for simplicity, or we can use COD and just update status
            
        if (res.status !== 201) throw new Error(`Checkout failed: ${JSON.stringify(res.body)}`);
        const orderId = res.body.data.order.id;
        const orderNumber = res.body.data.order.order_number;
        console.log(`Order Placed successfully! Order ID: ${orderId}, Number: ${orderNumber}`);


        // --- STEP 5: MANAGE ORDER (ADMIN) => SHIPPED ---
        console.log("\n-> Step 5: Admin Ships Order (Triggering Delhivery)");
        // Update to shipped
        res = await request(app).put(`/api/v1/orders/${orderId}/status`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ status_name: 'shipped', note: 'Sent for shipping' });
        
        console.log("Status Update response Code:", res.status);
        if (res.status === 200) {
            console.log("Successfully triggered shipped status. Checking response Details:");
            console.log(JSON.stringify(res.body).substring(0, 200));
        } else {
            console.log(`FAILED TO SHIP. Error: ${JSON.stringify(res.body)}`);
        }

        // --- STEP 6: VERIFY ORDER TRACKING (USER/GUEST) ---
        console.log("\n-> Step 6: Verify Delivery Status locally via GET Order API");
        res = await request(app).get(`/api/v1/orders/${orderId}`)
            .set('Authorization', `Bearer ${customerToken}`);
        
        console.log("Order Fetch Response Code:", res.status);
        const fetchedOrder = res.body.data;
        const shipments = fetchedOrder.Shipments;
        if (shipments && shipments.length > 0) {
            console.log(`Shipment found! AWB: ${shipments[0].tracking_number}`);
        } else {
            console.log("NO SHIPMENT RECORD CREATED in DB! Check server logs to see if Delhivery threw an error.");
        }
        
        console.log("\nChecking estimated TAT for Pincode...");
        res = await request(app).get(`/api/v1/orders/eta?pincode=400001`)
            .set('Authorization', `Bearer ${customerToken}`);
        console.log("ETA Response:", JSON.stringify(res.body.data));

    } catch (err) {
        console.error("!!! E2E SCRIPT ERROR !!!");
        console.error(err.message);
    } finally {
        console.log("=== FINISHED ===");
        process.exit(0);
    }
}

runE2E();
