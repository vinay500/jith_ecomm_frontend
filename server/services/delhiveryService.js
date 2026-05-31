const axios = require('axios');
const logger = require('../utils/logger').createServiceLogger('delivery');

// const BASE_URL = process.env.DELHIVERY_STAGING_BASE_URL || 'https://staging-express.delhivery.com/c/api/pin-codes/json/';
const BASE_URL = process.env.DELHIVERY_PROD_BASE_URL
const TAT_STAGING_URL = process.env.DELHIVERY_TAT_STAGING_URL
const TAT_PROD_URL = process.env.DELHIVERY_TAT_PROD_URL
const API_TOKEN = process.env.DELHIVERY_API_KEY
const PICKUP_LOCATION = process.env.DELHIVERY_PICKUP_LOCATION

const getHeaders = () => ({
    'Authorization': `Token ${API_TOKEN}`,
    'Accept': 'application/json',
    'Content-Type': 'application/json'
});

/**
 * Check if Delhivery is configured
 */
const isConfigured = () => {
    if (!API_TOKEN) {
        logger.warn('Delhivery API key not found. Shipment features will fail.');
        return false;
    }
    return true;
};

/**
 * Create a B2C shipment in Delhivery
 * @param {Object} params
 * @param {string} params.orderNumber - Our order number (used as Delhivery order ref)
 * @param {string} params.name - Consignee (customer) name
 * @param {string} params.phone - Customer phone
 * @param {string} params.address - Delivery address
 * @param {string} params.city - Delivery city
 * @param {string} params.state - Delivery state
 * @param {string} params.pincode - Delivery pincode
 * @param {string} params.country - Delivery country (default India)
 * @param {number} params.totalAmount - Order total
 * @param {string} params.paymentMode - 'Prepaid' or 'COD'
 * @param {number} params.codAmount - COD amount (0 for prepaid)
 * @param {string} params.productsDesc - Product description
 * @param {number} params.weight - Weight in grams
 * @param {string} params.returnAddress - Return/warehouse address
 * @param {string} params.returnCity
 * @param {string} params.returnState
 * @param {string} params.returnPin
 * @param {string} params.returnPhone
 * @param {string} params.returnCountry
 * @param {string} params.sellerName
 * @returns {Object} Delhivery response with waybill (AWB)
 */
exports.createShipment = async (params) => {
    if (!isConfigured()) throw new Error('Delhivery not configured');

    const shipmentData = {
        shipments: [
            {
                name: params.name,
                add: params.address,
                pin: params.pincode,
                city: params.city,
                state: params.state,
                country: params.country || 'India',
                phone: params.phone,
                order: params.orderNumber,
                payment_mode: params.paymentMode || 'Prepaid',
                return_pin: params.returnPin || '',
                return_city: params.returnCity || '',
                return_phone: params.returnPhone || '',
                return_add: params.returnAddress || '',
                return_state: params.returnState || '',
                return_country: params.returnCountry || 'India',
                products_desc: params.productsDesc || '',
                hsn_code: params.hsnCode || '',
                cod_amount: params.codAmount || '',
                order_date: new Date().toISOString(),
                total_amount: params.totalAmount || '',
                seller_add: params.returnAddress || '',
                seller_name: params.sellerName || params.returnName || '',
                seller_inv: params.sellerInv || params.orderNumber || '',
                quantity: params.quantity || 1,
                waybill: '', // Let Delhivery auto-generate
                shipment_length: params.length || 10,
                shipment_width: params.width || 10,
                shipment_height: params.height || 10,
                weight: params.weight || 500, // grams
                fragile_shipment: params.isFragile ? 'yes' : 'no',
                dangerous_good: params.isDangerousGood ? 'yes' : 'no',
                shipping_mode: params.shippingMode || 'Surface',
                extra_parameters: {
                    return_name: params.returnName || ''
                }
            }
        ],
        pickup_location: {
            name: params.pickupLocationName || PICKUP_LOCATION
        }
    };

    try {
        const response = await axios.post(
            `${BASE_URL}/api/cmu/create.json`,
            `format=json&data=${JSON.stringify(shipmentData)}`,
            {
                headers: {
                    ...getHeaders(),
                    'Content-Type': 'application/json'
                }
            }
        );

        logger.info(`Delhivery shipment created for order ${params.orderNumber}`, {
            waybill: response.data?.packages?.[0]?.waybill,
            status: response.data?.packages?.[0]?.status
        });

        return response.data;
    } catch (error) {
        logger.error(`Delhivery shipment creation failed: ${error.response?.data?.rmk || error.message}`);
        throw new Error(error.response?.data?.rmk || 'Failed to create shipment with Delhivery');
    }
};

/**
 * Track a shipment by AWB/waybill number
 * @param {string} waybill - The AWB tracking number
 * @returns {Object} Tracking data with scans and status
 */
exports.trackShipment = async (waybill) => {
    if (!isConfigured()) throw new Error('Delhivery not configured');

    try {
        const response = await axios.get(
            `${BASE_URL}/api/v1/packages/json/`,
            {
                params: { waybill },
                headers: getHeaders()
            }
        );

        const shipmentData = response.data?.ShipmentData?.[0]?.Shipment;
        if (!shipmentData) {
            return { found: false, waybill, message: 'No tracking data found' };
        }

        return {
            found: true,
            waybill,
            status: shipmentData.Status?.Status || 'Unknown',
            statusCode: shipmentData.Status?.StatusCode,
            statusLocation: shipmentData.Status?.StatusLocation,
            statusDateTime: shipmentData.Status?.StatusDateTime,
            origin: shipmentData.Origin,
            destination: shipmentData.Destination,
            expectedDelivery: shipmentData.ExpectedDeliveryDate,
            scans: (shipmentData.Scans || []).map(scan => ({
                status: scan.ScanDetail?.Scan,
                location: scan.ScanDetail?.ScannedLocation,
                dateTime: scan.ScanDetail?.ScanDateTime,
                instructions: scan.ScanDetail?.Instructions
            }))
        };
    } catch (error) {
        logger.error(`Delhivery tracking failed for ${waybill}: ${error.message}`);
        throw new Error('Failed to get tracking data from Delhivery');
    }
};

/**
 * Cancel a shipment before pickup
 * @param {string} waybill - AWB number to cancel
 * @returns {Object} Cancellation response
 */
exports.cancelShipment = async (waybill) => {
    if (!isConfigured()) throw new Error('Delhivery not configured');

    try {
        const response = await axios.post(
            `${BASE_URL}/api/p/edit`,
            JSON.stringify({ waybill, cancellation: true }),
            { headers: getHeaders() }
        );

        logger.info(`Delhivery shipment cancelled: ${waybill}`);
        return response.data;
    } catch (error) {
        logger.error(`Delhivery cancellation failed for ${waybill}: ${error.message}`);
        throw new Error('Failed to cancel shipment with Delhivery');
    }
};

/**
 * Check if a pincode is serviceable by Delhivery
 * @param {string} pincode - Delivery pincode to check
 * @returns {Object} Serviceability data
 */
exports.checkPincodeServiceability = async (pincode) => {
    if (!isConfigured()) throw new Error('Delhivery not configured');

    try {
        const response = await axios.get(
            `${BASE_URL}/c/api/pin-codes/json/`,
            {
                params: { filter_codes: pincode },
                headers: getHeaders()
            }
        );

        const deliveryCodes = response.data?.delivery_codes || [];
        if (deliveryCodes.length === 0) {
            return { serviceable: false, pincode, message: 'Pincode not serviceable' };
        }

        const info = deliveryCodes[0]?.postal_code;
        const remarks = info?.remarks || '';

        // As per documentation: If any pin code is serviceable only then order creation or any further API needs to be used.
        // remark as "Embargo" indicates temporary NSZ, while a blank remark means the pincode is serviceable.
        const isServiceable = remarks === '' || remarks === null;

        return {
            serviceable: isServiceable,
            pincode,
            city: info?.city,
            state: info?.state_code,
            district: info?.district,
            cod: info?.cod === 'Y',
            prepaid: info?.pre_paid === 'Y',
            pickup: info?.pickup === 'Y',
            repl: info?.repl === 'Y',
            maxCodAmount: info?.max_amount || null,
            estimatedDays: info?.max_days || null,
            message: isServiceable ? 'Pincode is serviceable' : `Pincode is not serviceable: ${remarks}`
        };
    } catch (error) {
        const status = error.response?.status || 500;
        const message = error.response?.data?.rmk || error.message;
        logger.error(`Delhivery pincode check failed for ${pincode}: ${message}`);

        // If it's a 404, it might still be a typo or the pincode is truly unknown by the API in a weird way
        // But we already checked deliveryCodes.length === 0 above for "not serviceable"

        const AppError = require('../utils/AppError');
        throw new AppError(
            `Failed to verify pincode: ${message}`,
            status >= 500 ? 502 : status,
            'DELHIVERY_API_ERROR'
        );
    }
};

/**
 * Get the shipping label URL for a waybill
 * @param {string} waybill - AWB number
 * @returns {string} URL to the shipping label PDF
 */
exports.getShippingLabelUrl = (waybill) => {
    return `${BASE_URL}/api/p/packing_slip?wbns=${waybill}&pdf=true`;
};

/**
 * Calculate shipping cost based on weight, origin, and destination
 */
exports.calculateShippingCost = async (params) => {
    if (!isConfigured()) throw new Error('Delhivery not configured');
    try {
        const { origin, destination, weight, paymentMode = 'Prepaid', codAmount = 0 } = params;
        const response = await axios.get(
            `${BASE_URL}/api/kinko/v1/invoice/charges/.json`,
            {
                params: {
                    md: paymentMode === 'COD' ? 'C' : 'S',
                    o_pin: origin,
                    d_pin: destination,
                    cgm: weight, // weight in grams
                    cod: codAmount,
                },
                headers: getHeaders()
            }
        );
        return response.data;
    } catch (error) {
        logger.error(`Delhivery Shipping Cost API failed: ${error.message}`);
        throw new Error('Failed to calculate shipping cost');
    }
};

/**
 * Get Estimated Turn Around Time (TAT)
 */
exports.getEstimatedTAT = async (originPincode, destPincode) => {
    if (!isConfigured()) throw new Error('Delhivery not configured');

    // Using production TAT API as per user request
    const tatUrl = TAT_PROD_URL;

    // Format today's date as 'YYYY-MM-DD HH:mm' for the API
    const now = new Date();
    const formattedDate = now.toISOString().split('T')[0] + ' ' +
        String(now.getHours()).padStart(2, '0') + ':' +
        String(now.getMinutes()).padStart(2, '0');

    try {
        const response = await axios.get(
            tatUrl,
            {
                params: {
                    origin_pin: originPincode,
                    destination_pin: destPincode,
                    mot: 'S', // Surface
                    pdt: 'B2C',
                    expected_pickup_date: formattedDate
                },
                headers: getHeaders()
            }
        );
        return response.data;
    } catch (error) {
        logger.error(`Delhivery TAT API failed: ${error.message}`);
        // Fallback gracefully so checkout doesn't block if API fails
        return { error: 'Failed to fetch TAT', fallbackDays: 5 };
    }
};

/**
 * Register a new warehouse/pickup location
 */
exports.createWarehouse = async (params) => {
    if (!isConfigured()) throw new Error('Delhivery not configured');
    try {
        const payload = {
            name: params.name || PICKUP_LOCATION,
            email: params.email,
            phone: params.phone,
            address: params.address,
            city: params.city,
            country: params.country || 'India',
            pin: params.pincode,
            return_address: params.returnAddress || params.address,
            return_pin: params.returnPincode || params.pincode,
            return_city: params.returnCity || params.city,
            return_state: params.returnState || params.state,
            return_country: params.returnCountry || 'India',
        };

        const response = await axios.post(
            `${BASE_URL}/api/backend/clientwarehouse/create/json/`,
            payload,
            { headers: getHeaders() }
        );
        logger.info(`Delhivery warehouse created: ${payload.name}`);
        return response.data;
    } catch (error) {
        logger.error(`Delhivery Warehouse Creation failed: ${error.message}`);
        throw new Error('Failed to set up Delhivery Warehouse');
    }
};

/**
 * Create Pickup Request (PUR)
 */
exports.createPickupRequest = async (pickupDetails) => {
    if (!isConfigured()) throw new Error('Delhivery not configured');
    try {
        // pickupDetails typically include: pickup_time, pickup_date, pickup_location, expected_package_count
        const response = await axios.post(
            `${BASE_URL}/fm/request/new/`,
            pickupDetails,
            { headers: getHeaders() }
        );
        logger.info(`Delhivery Pickup generated for location: ${pickupDetails.pickup_location}`);
        return response.data;
    } catch (error) {
        logger.error(`Delhivery PUR Creation failed: ${error.message}`);
        throw new Error('Failed to create pickup request');
    }
};

/**
 * Download Document API (e.g. POD, specific waybill slips)
 */
exports.downloadDocument = async (waybill) => {
    if (!isConfigured()) throw new Error('Delhivery not configured');
    try {
        const response = await axios.get(
            `${BASE_URL}/api/p/packing_slip`,
            {
                params: { wbns: waybill },
                headers: getHeaders()
            }
        );
        return response.data;
    } catch (error) {
        logger.error(`Delhivery Document Download failed for ${waybill}: ${error.message}`);
        throw new Error('Failed to download document');
    }
};
