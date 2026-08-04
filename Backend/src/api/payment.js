const PaymentService = require("../services/payments-service");
const UserAuth = require("./middlewares/auth");

module.exports = (app) => {
    const service = typeof PaymentService === 'function' ? new PaymentService() : new PaymentService.default();

    app.post("/payment/order", UserAuth, async (req, res, next) => {
        try {
            const { amount, salesOrderId, customerName, customerEmail, customerContact, customerId } = req.body;
            const userInfo = req.user ? { id: req.user._id, name: req.user.fullName } : {};
            const customerInfo = { name: customerName, email: customerEmail, contact: customerContact, customerId };

            const data = await service.createRazorpayOrder(amount, salesOrderId, customerInfo, userInfo);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });

    app.post("/payment/verify", UserAuth, async (req, res, next) => {
        try {
            const { razorpay_order_id, razorpay_payment_id, razorpay_signature, salesOrderId } = req.body;
            const userInfo = req.user ? { id: req.user._id, name: req.user.fullName } : {};

            const result = await service.verifyPayment(
                razorpay_order_id,
                razorpay_payment_id,
                razorpay_signature,
                salesOrderId,
                userInfo
            );
            if (result.success) {
                return res.json(result);
            } else {
                return res.status(400).json(result);
            }
        } catch (err) {
            next(err);
        }
    });

    app.post("/payment/qr", UserAuth, async (req, res, next) => {
        try {
            const { amount, description, salesOrderId } = req.body;
            const userInfo = req.user ? { id: req.user._id, name: req.user.fullName } : {};

            const data = await service.createQRCode(amount, description, salesOrderId, userInfo);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });

    app.post("/payment/upi-link", UserAuth, async (req, res, next) => {
        try {
            const { amount, customerName, customerEmail, customerContact, description, salesOrderId } = req.body;
            const userInfo = req.user ? { id: req.user._id, name: req.user.fullName } : {};

            const data = await service.createUPIPaymentLink(
                amount,
                customerName,
                customerEmail,
                customerContact,
                description,
                salesOrderId,
                userInfo
            );
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });

    app.post("/payment/invoice", UserAuth, async (req, res, next) => {
        try {
            const { amount, customerName, customerEmail, customerContact, description, salesOrderId } = req.body;
            const userInfo = req.user ? { id: req.user._id, name: req.user.fullName } : {};

            const data = await service.generateInvoice(
                amount,
                customerName,
                customerEmail,
                customerContact,
                description,
                salesOrderId,
                userInfo
            );
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });

    app.post("/payment/webhook", async (req, res, next) => {
        try {
            const signature = req.headers['x-razorpay-signature'];
            const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET;

            const data = await service.verifyWebhook(req.body, signature, webhookSecret);
            return res.status(200).json(data);
        } catch (err) {
            console.error("Webhook Verification Failed:", err.message);
            return res.status(400).json({ error: err.message });
        }
    });

    app.get("/payment", UserAuth, async (req, res, next) => {
        try {
            const data = await service.Get(req.query);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });

    app.get("/payment/:id", UserAuth, async (req, res, next) => {
        try {
            const data = await service.GetById(req.params.id);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });
};