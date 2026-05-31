# Sunbeam Shop Pro - Comprehensive Manual Testing Guide

This guide provides a step-by-step workflow to completely test the Sunbeam Shop Pro application end-to-end, simulating real-world usage across different user roles.

---

## Phase 1: Initial Setup & Admin Bootstrap

1. **Start the Servers**
   - Ensure your PostgreSQL database is running.
   - Start the backend: `npm run dev` in the `server/` folder.
   - Start the frontend: `npm run dev` (or equivalent) in the frontend folder.

2. **Register the First User**
   - Go to the frontend application in your browser.
   - Navigate to the **Register** page.
   - Create a new account (e.g., `admin@test.com`).
   - *Check your backend terminal for the OTP if using the mock SMS provider.*
   - Log in with the OTP. You are now a `customer` by default.

3. **Promote User to Admin (Database Level)**
   - Open your database interface (pgAdmin, DBeaver, or psql).
   - Run the query: `UPDATE users SET role = 'admin' WHERE email = 'admin@test.com';`
   - Go back to the frontend, log out, and log back in to refresh your JWT token with Admin privileges.

---

## Phase 2: Admin Setup (Catalog & Inventory)

1. **Test Category Management**
   - Navigate to the **Admin Dashboard** -> **Categories**.
   - **Create**: Add a new category (e.g., "Electronics") with an image.
   - **Read**: Verify it appears in the list.
   - **Update**: Edit the category name (e.g., "Smart Electronics").
   - **Delete**: (Optional) Try deleting a test category to ensure the delete works.

2. **Test Product Management**
   - Navigate to **Admin Dashboard** -> **Products**.
   - **Create**: Add a new product (e.g., "Laptop"). Assign it to the "Smart Electronics" category. Set an MRP, Selling Price, and add an image.
   - **Read**: Verify it appears in the list.
   - *Note: At this point, the product stock is 0, so it might show as "Out of Stock" on the customer frontend.*

3. **Test Inventory & Purchases (Stocking up)**
   - Navigate to **Admin Dashboard** -> **Purchases / Inventory**.
   - Create a new **Purchase Order** for the "Laptop" product to simulate buying stock from a supplier (e.g., Qty: 50).
   - Mark the Purchase Order as **Received**.
   - Verify that the Product's stock is now updated to 50.

---

## Phase 3: The Customer Journey

1. **Register a Real Customer**
   - Open an incognito window or log out.
   - Register a new account (e.g., `customer@test.com`).
   - Log in using the terminal OTP.

2. **Browsing & Searching**
   - Go to the **Home Page**.
   - Verify that the "Smart Electronics" category is visible.
   - Click the category or browse products to find the "Laptop" you created.
   - Verify the image, MRP, Selling Price, and "In Stock" status are correctly displayed.
   - Test the **Search Bar**: Search for "Lap" and ensure the product appears in the results.

3. **Shopping Cart**
   - Open the "Laptop" product page.
   - Add **1 quantity** to the cart.
   - Verify the cart icon updates (shows 1 item).
   - Open the Cart page.
   - Increase the quantity to 2, then decrease back to 1. Verify the total price updates automatically.
   - Test removing an item completely, then add it back.

4. **Checkout & Payment (Razorpay)**
   - Proceed to Checkout from the Cart.
   - Add a new **Shipping Address** (fill out street, city, state, zip).
   - Select the address and proceed to Payment.
   - The **Razorpay Test Checkout** modal should open.
   - Use the test card (`4111 1111 1111 1111`, any future expiry, any CVV).
   - Enter a dummy OTP and complete the payment.

---

## Phase 4: Order Fulfillment & Delivery 

1. **Verify Order Placement (Customer)**
   - After successful payment, verify you are redirected to an "Order Success" or "Order Summary" page.
   - Navigate to your **My Orders** section as the customer.
   - Verify the order is listed with a status of `paid` or `processing`.

2. **Manage Order (Admin)**
   - Switch back to your Admin window.
   - Navigate to **Admin Dashboard** -> **Orders**.
   - You should see the recent order from the customer.
   - Update the Order Status from `processing` -> `shipped`.
   - Update the Order Status from `shipped` -> `out_for_delivery`.

3. **Customer Status Verification**
   - Switch back to the Customer window.
   - Refresh the **My Orders** page.
   - Verify that the status correctly reflects `out_for_delivery`.

4. **Complete the Delivery**
   - In the Admin panel, change the Order Status to `delivered`.
   - Verify the customer sees it as `delivered`.

---

## Phase 5: Post-Order Actions

1. **Product Reviews**
   - As the Customer, go to the "Laptop" product page.
   - Because you have successfully purchased and received the item, you should now be allowed to leave a review.
   - Add a 5-star rating and a comment (e.g., "Great laptop!").
   - Verify the review appears on the product page and the average rating is updated.

2. **Returns & Refunds (Optional)**
   - As the Customer, go to **My Orders**.
   - For the delivered order, initiate a **Return Request**. Upload a dummy image claiming a defect.
   - Switch to the Admin window -> **Returns** section.
   - Approve the return.
   - Check if the system processes the refund (or updates the status to refund pending/completed).

---

## Phase 6: Edge Cases & Validation

1. **Stock Limits**
   - Try to add 51 Laptops to the customer's cart (since we only stocked 50). The system should prevent this.
2. **Access Control (RBAC)**
   - Try navigating to `/admin` as the regular Customer. The frontend should block you, and direct API calls using the customer's token should return 403 Forbidden.
3. **Cart Persistence**
   - Add an item to the cart, refresh the page, and ensure the item is still there.

---
**Happy Testing!** Following this guide will ensure 100% of your critical application workflows are fully functional.
