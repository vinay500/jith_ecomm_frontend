# Order & Fulfillment Process Flowchart

This document outlines the end-to-end flow of an order from user checkout to delivery, including the new manual admin-triggered fulfillment step.

```mermaid
graph TD
    A[User: Add Products to Cart] --> B[User: Proceed to Payment]
    B --> C{Order Creation}
    C -->|Order Status: pending| D[Admin: Notified of New Order]
    C --> E[Razorpay Payment Intent Created]
    E --> F{User Completes Payment?}
    F -->|No| G[Order Remains Pending/Cancelled]
    F -->|Yes| H[Order Status: processing]
    H --> I[Admin: Notified - READY FOR PACKING]
    
    subgraph Admin Fulfillment (Manual Trigger)
    I --> J[Admin: Inspect & Pack Items]
    J --> K[Admin: Change Order Status to 'shipped']
    K --> L[Trigger Delhivery API: createShipment]
    L --> M[Waybill (AWB) Generated & Shipment Created]
    end

    M --> N[Logistics: Package Picked Up by Delhivery]
    
    subgraph Automatic Tracking Sync
    N --> O[Background Task: deliverySync.js Runs Periodic Checks]
    O --> P{Status Updated?}
    P -->|Yes| Q[Update Shipment Status: in_transit / out_for_delivery]
    Q --> O
    P -->|Delivered| R[Order Status: delivered]
    end

    R --> S[Order Complete]
```

## Flow Description

1.  **Checkout & Payment**: Order is created in `pending` status. Admin is notified.
2.  **Payment Verification**: Once payment is completed via Razorpay, status becomes `processing`. Admin is notified that the order is ready for packing.
3.  **Manual Admin Action**: The admin manually changes the status to `shipped` after packing. This is the **only time** a Delhivery shipment is created.
4.  **Automatic Tracking**: A background process (`deliverySync.js`) periodically pulls the latest status from Delhivery and updates the database automatically until the package is marked as `delivered`.
