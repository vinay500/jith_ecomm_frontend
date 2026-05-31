# Delhivery Shipment API Test Curls

These curls are configured for testing shipment creation. 

> [!IMPORTANT]
> 1. **Authorization**: These curls use the Hoppscotch variable `{{delhivery api token}}`. 
> 2. **Warehouse Name**: Replace `"Warehouse_Main"` with your actual registered warehouse name from the Delhivery dashboard.
> 3. **Order ID**: You **must** change the `"order"` ID for every request as Delhivery requires unique Order IDs.
> 4. **Phone Numbers**: Set the `"phone"` to a valid 10-digit number.

---

## 1. Staging - Ameerpet (Address 1)
**URL**: `https://staging-express.delhivery.com/api/cmu/create.json`

```bash
curl --request POST \
	--url https://staging-express.delhivery.com/api/cmu/create.json \
	--header 'Accept: application/json' \
	--header 'Authorization: Token {{delhivery api token}}' \
	--header 'Content-Type: application/json' \
	--data 'format=json&data={
  "shipments": [
    {
      "name": "Test Consignee One",
      "add": "3rd floor, swathi plaza, beside nxp medical center, wellness hospitals, ameerpet",
      "pin": "500016",
      "city": "Hyderabad",
      "state": "Telangana",
      "country": "India",
      "phone": "9999999991",
      "order": "STG_ORD_AMEER_001",
      "payment_mode": "Prepaid",
      "products_desc": "Test Item Ameerpet",
      "hsn_code": "123456",
      "total_amount": "500",
      "quantity": "1",
      "weight": "500",
      "shipment_width": "10",
      "shipment_height": "10",
      "shipment_length": "10",
      "shipping_mode": "Surface"
    }
  ],
  "pickup_location": {
    "name": "Warehouse_Main"
  }
}'
```

---

## 2. Staging - Nri's Colony (Address 2)
**URL**: `https://staging-express.delhivery.com/api/cmu/create.json`

```bash
curl --request POST \
	--url https://staging-express.delhivery.com/api/cmu/create.json \
	--header 'Accept: application/json' \
	--header 'Authorization: Token {{delhivery api token}}' \
	--header 'Content-Type: application/json' \
	--data 'format=json&data={
  "shipments": [
    {
      "name": "Test Consignee Two",
      "add": "4-183/69, Road no 5, Nris Colony, Next to Ramky Villas, near Abhyudaya Nagar",
      "pin": "500030",
      "city": "Hyderabad",
      "state": "Telangana",
      "country": "India",
      "phone": "9999999992",
      "order": "STG_ORD_NRIS_001",
      "payment_mode": "Prepaid",
      "products_desc": "Test Item NRIS",
      "hsn_code": "123456",
      "total_amount": "750",
      "quantity": "1",
      "weight": "500",
      "shipment_width": "10",
      "shipment_height": "10",
      "shipment_length": "10",
      "shipping_mode": "Surface"
    }
  ],
  "pickup_location": {
    "name": "Warehouse_Main"
  }
}'
```

---

## 3. Production - Ameerpet (Address 1)
**URL**: `https://track.delhivery.com/api/cmu/create.json`

```bash
curl --request POST \
	--url https://track.delhivery.com/api/cmu/create.json \
	--header 'Accept: application/json' \
	--header 'Authorization: Token {{delhivery api token}}' \
	--header 'Content-Type: application/json' \
	--data 'format=json&data={
  "shipments": [
    {
      "name": "Test Consignee One",
      "add": "3rd floor, swathi plaza, beside nxp medical center, wellness hospitals, ameerpet",
      "pin": "500016",
      "city": "Hyderabad",
      "state": "Telangana",
      "country": "India",
      "phone": "9999999991",
      "order": "PRD_ORD_AMEER_001",
      "payment_mode": "Prepaid",
      "products_desc": "Prod Item Ameerpet",
      "hsn_code": "123456",
      "total_amount": "500",
      "quantity": "1",
      "weight": "500",
      "shipment_width": "10",
      "shipment_height": "10",
      "shipment_length": "10",
      "shipping_mode": "Surface"
    }
  ],
  "pickup_location": {
    "name": "Warehouse_Main"
  }
}'
```

---

## 4. Production - Nri's Colony (Address 2)
**URL**: `https://track.delhivery.com/api/cmu/create.json`

```bash
curl --request POST \
	--url https://track.delhivery.com/api/cmu/create.json \
	--header 'Accept: application/json' \
	--header 'Authorization: Token {{delhivery api token}}' \
	--header 'Content-Type: application/json' \
	--data 'format=json&data={
  "shipments": [
    {
      "name": "Test Consignee Two",
      "add": "4-183/69, Road no 5, Nris Colony, Next to Ramky Villas, near Abhyudaya Nagar",
      "pin": "500030",
      "city": "Hyderabad",
      "state": "Telangana",
      "country": "India",
      "phone": "9999999992",
      "order": "PRD_ORD_NRIS_001",
      "payment_mode": "Prepaid",
      "products_desc": "Prod Item NRIS",
      "hsn_code": "123456",
      "total_amount": "750",
      "quantity": "1",
      "weight": "500",
      "shipment_width": "10",
      "shipment_height": "10",
      "shipment_length": "10",
      "shipping_mode": "Surface"
    }
  ],
  "pickup_location": {
    "name": "Warehouse_Main"
  }
}'
```
