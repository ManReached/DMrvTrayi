const PaymentService = require("../services/payments-service")

module.exports = (app) => {
    const service = typeof PaymentService === 'function' ? new PaymentService() : new PaymentService.default();

    app.post("/payment/order", async (req, res, next) => {
        try {
            const { amount } = req.body;
            const data = await service.createRazorpayOrder(amount);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });

    app.post("/payment/verify", async (req, res, next) => {
        try {
            const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
            const verified = await service.verifyPayment(razorpay_order_id, razorpay_payment_id, razorpay_signature);
            if (verified) {
                return res.json({ success: true, message: "Payment verified successfully" });
            } else {
                return res.status(400).json({ success: false, message: "Invalid signature" });
            }
        } catch (err) {
            next(err);
        }
    });

    app.post("/payment/qr", async (req, res, next) => {
        try {
            const { amount, description } = req.body;
            const data = await service.createQRCode(amount, description);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });

    app.post("/payment/upi-link", async (req, res, next) => {
        try {
            const { amount, customerName, customerEmail, customerContact, description } = req.body;
            const data = await service.createUPIPaymentLink(amount, customerName, customerEmail, customerContact, description);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });

    app.post("/payment/invoice", async (req, res, next) => {
        try {
            const { amount, customerName, customerEmail, customerContact, description } = req.body;
            const data = await service.generateInvoice(amount, customerName, customerEmail, customerContact, description);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });

    app.post("/payment/webhook", async (req, res, next) => {
        try {
            // Razorpay sends the signature in the 'x-razorpay-signature' header
            const signature = req.headers['x-razorpay-signature'];
            
            // In a real app, you would set a webhook secret in your .env file
            // Let's assume process.env.RAZORPAY_WEBHOOK_SECRET for now, or fallback
            const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET;

            const data = await service.verifyWebhook(req.body, signature, webhookSecret);
            
            // Razorpay requires a 200 OK response immediately upon receiving the webhook
            return res.status(200).json(data);
        } catch (err) {
            console.error("Webhook Verification Failed:", err.message);
            // Even if verification fails, you should return 200 or 400. We will return 400.
            return res.status(400).json({ error: err.message });
        }
    });

};