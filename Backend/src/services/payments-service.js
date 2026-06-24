const razorpay = require("../config/razorpay.js");
const crypto = require("crypto");

class PaymentService {

    async createRazorpayOrder(amount) {
        const options = {
            amount: amount * 100,
            currency: "INR",
            receipt: `receipt_order_${Date.now()}`,
        };

        try {
            const order = await razorpay.orders.create(options);
            return order;
        } catch (error) {
            console.error("Razorpay order creation error:", error);
            throw error;
        }
    }

    async verifyPayment(razorpay_order_id, razorpay_payment_id, razorpay_signature) {
        const body = `${razorpay_order_id}|${razorpay_payment_id}`;

        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest('hex');

        return expectedSignature === razorpay_signature;
    }

    async createQRCode(amount, description = "QR Code Payment") {
        const options = {
            type: "upi_qr",
            usage: "single_use",
            fixed_amount: true,
            payment_amount: amount * 100,
            description: description,
            close_by: Math.round(Date.now() / 1000) + 15 * 60,
            notes: {
                purpose: "UPI QR Payment"
            }
        };

        try {
            const qrCode = await razorpay.qrCode.create(options);
            return qrCode;
        } catch (error) {
            console.error("Razorpay QR creation error:", error);
            throw error;
        }
    }

    async createUPIPaymentLink(amount, customerName, customerEmail, customerContact, description = "UPI Payment") {
        const options = {
            amount: amount * 100,
            currency: "INR",
            accept_partial: false,
            description: description,
            reminder_enable: true,
            notes: {
                payment_type: "UPI"
            }
        };

        if (customerName || customerEmail || customerContact) {
            options.customer = {};
            if (customerName) options.customer.name = customerName;
            if (customerEmail) options.customer.email = customerEmail;
            if (customerContact) options.customer.contact = customerContact;

            options.notify = {
                sms: !!customerContact,
                email: !!customerEmail
            };
        }

        try {
            const paymentLink = await razorpay.paymentLink.create(options);
            return paymentLink;
        } catch (error) {
            console.error("Razorpay Payment Link creation error:", error);
            throw error;
        }
    }

    async generateInvoice(amount, customerName, customerEmail, customerContact, description = "Invoice Generation") {
        const options = {
            type: "invoice",
            description: description,
            line_items: [
                {
                    name: "Item/Service Charge",
                    description: description,
                    amount: amount * 100,
                    currency: "INR",
                    quantity: 1
                }
            ],
            sms_notify: customerContact ? 1 : 0,
            email_notify: customerEmail ? 1 : 0,
            currency: "INR"
        };

        if (customerName || customerEmail || customerContact) {
            options.customer = {};
            if (customerName) options.customer.name = customerName;
            if (customerEmail) options.customer.email = customerEmail;
            if (customerContact) options.customer.contact = customerContact;
        }

        try {
            const invoice = await razorpay.invoices.create(options);
            return invoice;
        } catch (error) {
            console.error("Razorpay Invoice creation error:", error);
            throw error;
        }
    }

    async verifyWebhook(reqBody, signature, webhookSecret) {
        // Razorpay SDK provides a utility to validate webhook signatures
        const expectedSignature = crypto
            .createHmac('sha256', webhookSecret)
            .update(JSON.stringify(reqBody))
            .digest('hex');

        if (expectedSignature !== signature) {
            throw new Error("Invalid webhook signature");
        }

        // Webhook signature is valid. Now you can process the event.
        const eventType = reqBody.event;
        const payload = reqBody.payload;

        console.log(`✅ Razorpay Webhook Verified: ${eventType}`);

        switch (eventType) {
            // --- SUCCESS EVENTS ---
            case 'payment.captured':
                console.log("✅ Payment successfully captured:", payload.payment.entity.id, "Order:", payload.payment.entity.order_id);
                break;
            case 'order.paid':
                console.log("✅ Order fully paid:", payload.order.entity.id);
                break;
            case 'payment.link.paid':
                console.log("✅ Payment Link successfully paid:", payload.payment_link.entity.id);
                break;
            case 'invoice.paid':
                console.log("✅ Invoice successfully paid:", payload.invoice.entity.id);
                break;

            // --- PENDING / AUTHORIZED EVENTS ---
            case 'payment.authorized':
                // This happens when payment is successful but not yet captured (if auto-capture is off)
                console.log("⏳ Payment authorized but pending capture:", payload.payment.entity.id);
                break;
            case 'invoice.partially_paid':
                console.log("⏳ Invoice partially paid:", payload.invoice.entity.id);
                break;
            case 'payment.link.partially_paid':
                console.log("⏳ Payment Link partially paid:", payload.payment_link.entity.id);
                break;

            // --- FAILURE EVENTS ---
            case 'payment.failed':
                console.error("❌ Payment failed:", payload.payment.entity.id);
                console.error("Reason:", payload.payment.entity.error_description);
                break;
            case 'invoice.failed':
                console.error("❌ Invoice payment failed:", payload.invoice.entity.id);
                break;

            // --- EXPIRY / CANCELLATION EVENTS ---
            case 'invoice.expired':
                console.warn("⚠️ Invoice expired:", payload.invoice.entity.id);
                break;
            case 'payment.link.expired':
                console.warn("⚠️ Payment Link expired:", payload.payment_link.entity.id);
                break;
            case 'payment.link.cancelled':
                console.warn("⚠️ Payment Link cancelled by admin:", payload.payment_link.entity.id);
                break;

            // --- REFUND EVENTS ---
            case 'refund.processed':
                console.log("↩️ Refund successfully processed:", payload.refund.entity.id);
                break;
            case 'refund.failed':
                console.error("❌ Refund failed to process:", payload.refund.entity.id);
                break;

            default:
                console.log("ℹ️ Unhandled webhook event:", eventType);
        }

        return { status: "success", event: eventType };
    }

}

module.exports = PaymentService;