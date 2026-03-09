const fs = require('fs');

const collection = {
    info: {
        name: "NC Techvastra APIs",
        description: "Complete PostgreSQL-based local server endpoints.",
        schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
    },
    item: [
        {
            name: "Authentication",
            item: [
                {
                    name: "Request OTP",
                    request: {
                        method: "POST",
                        header: [{ key: "Content-Type", value: "application/json" }],
                        url: "http://localhost:5000/api/v1/auth/otp/request",
                        body: { mode: "raw", raw: JSON.stringify({ mobile: "1234567890" }) }
                    }
                },
                {
                    name: "Verify OTP",
                    request: {
                        method: "POST",
                        header: [{ key: "Content-Type", value: "application/json" }],
                        url: "http://localhost:5000/api/v1/auth/otp/verify",
                        body: { mode: "raw", raw: JSON.stringify({ mobile: "1234567890", otp: "123456" }) }
                    }
                }
            ]
        },
        {
            name: "Products & Search",
            item: [
                {
                    name: "List Products (Keyset)",
                    request: { method: "GET", url: "http://localhost:5000/api/v1/products?limit=10" }
                },
                {
                    name: "Autocomplete Search",
                    request: { method: "GET", url: "http://localhost:5000/api/v1/products/search?q=shirt" }
                }
            ]
        },
        {
            name: "Admin Dashboard",
            item: [
                {
                    name: "Download CSV Order Report",
                    request: { method: "GET", url: "http://localhost:5000/api/v1/dashboard/reports/orders" }
                }
            ]
        }
    ]
};

fs.writeFileSync('NC-Techvastra-Postman-Collection.json', JSON.stringify(collection, null, 2));
console.log('NC-Techvastra-Postman-Collection.json generated successfully.');
