const razorpay = require("../config/razorpay.js");
const crypto = require("crypto");
const { v4: uuidv4 } = require("uuid");
const PaymentRepository = require("../database/models/payment");
const SalesOrderRepository = require("../database/models/salesOrder");
const ProductDashboardService = require("./productDashboard-service");

class PaymentService {
  async savePaymentRecord(paymentInputs, id) {
    if (id) {
      return await PaymentRepository.findOneAndUpdate(
        { $or: [{ id }, { razorpayPaymentId: id }, { razorpayOrderId: id }] },
        { $set: paymentInputs },
        { new: true, useFindAndModify: false }
      );
    } else {
      if (!paymentInputs.id) {
        paymentInputs.id = uuidv4();
      }
      return await PaymentRepository.create(paymentInputs);
    }
  }

  async createRazorpayOrder(amount, salesOrderId = "", customerInfo = {}, userInfo = {}) {
    const options = {
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `receipt_order_${Date.now()}`,
    };

    try {
      const order = await razorpay.orders.create(options);

      // Persist Payment record in DB
      const paymentData = {
        id: uuidv4(),
        salesOrderId: salesOrderId,
        razorpayOrderId: order.id,
        amount: amount,
        currency: order.currency || "INR",
        paymentMode: "Razorpay",
        paymentType: "ORDER",
        status: "CREATED",
        receipt: order.receipt,
        customerDetails: {
          name: customerInfo.name || "",
          email: customerInfo.email || "",
          contact: customerInfo.contact || "",
          customerId: customerInfo.customerId || "",
        },
        gatewayResponse: order,
        addedById: userInfo.id || "",
        addedByName: userInfo.name || "",
      };

      const paymentRecord = await PaymentRepository.create(paymentData);

      // Link paymentId to SalesOrder if salesOrderId provided
      if (salesOrderId) {
        await SalesOrderRepository.findOneAndUpdate(
          { id: salesOrderId },
          { $set: { paymentId: paymentRecord.id } },
          { useFindAndModify: false }
        );
      }

      return {
        status: true,
        msg: "Razorpay order created successfully",
        order,
        paymentRecord,
      };
    } catch (error) {
      console.error("Razorpay order creation error:", error);
      throw error;
    }
  }

  async verifyPayment(
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    salesOrderId = "",
    userInfo = {}
  ) {
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "mock_key_secret")
      .update(body)
      .digest("hex");

    const isVerified = expectedSignature === razorpay_signature;

    if (isVerified) {
      // Find existing payment record by razorpayOrderId or salesOrderId
      let paymentRecord = await PaymentRepository.findOne({
        $or: [{ razorpayOrderId: razorpay_order_id }, { salesOrderId: salesOrderId && salesOrderId }],
      });

      if (!paymentRecord && salesOrderId) {
        const order = await SalesOrderRepository.findOne({ id: salesOrderId });
        if (order && order.paymentId) {
          paymentRecord = await PaymentRepository.findOne({ id: order.paymentId });
        }
      }

      if (paymentRecord) {
        paymentRecord.razorpayPaymentId = razorpay_payment_id;
        paymentRecord.razorpaySignature = razorpay_signature;
        paymentRecord.status = "PAID";
        paymentRecord.updatedById = userInfo.id || "";
        paymentRecord.updatedByName = userInfo.name || "";
        paymentRecord.lastUpdated = new Date();

        await paymentRecord.save();
      } else {
        paymentRecord = await PaymentRepository.create({
          id: uuidv4(),
          salesOrderId: salesOrderId,
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          paymentMode: "Razorpay",
          paymentType: "ORDER",
          amount: 0,
          status: "PAID",
          addedById: userInfo.id || "",
          addedByName: userInfo.name || "",
        });
      }

      // Update SalesOrder payment status & reference
      const targetSalesOrderId = salesOrderId || paymentRecord.salesOrderId;
      if (targetSalesOrderId) {
        await SalesOrderRepository.findOneAndUpdate(
          { id: targetSalesOrderId },
          {
            $set: {
              paymentId: paymentRecord.id,
              paymentStatus: "PAID",
              paymentMode: "Razorpay",
            },
          },
          { useFindAndModify: false }
        );

        // Deduct inventory now that payment is confirmed
        const inventoryResult = await new ProductDashboardService().deductInventoryOnSale(
          targetSalesOrderId,
          userInfo
        );
        if (!inventoryResult.status) {
          console.error(
            `[Payment Verify] Inventory deduction failed for order ${targetSalesOrderId}: ${inventoryResult.msg}`
          );
        }
      }

      return {
        success: true,
        message: "Payment verified successfully",
        paymentRecord,
      };
    } else {
      // Record failed payment verification
      await PaymentRepository.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        { $set: { status: "FAILED" } },
        { useFindAndModify: false }
      );
      return { success: false, message: "Invalid signature" };
    }
  }

  async createQRCode(amount, description = "QR Code Payment", salesOrderId = "", userInfo = {}) {
    const options = {
      type: "upi_qr",
      usage: "single_use",
      fixed_amount: true,
      payment_amount: Math.round(amount * 100),
      description: description,
      close_by: Math.round(Date.now() / 1000) + 15 * 60,
      notes: {
        purpose: "UPI QR Payment",
        salesOrderId: salesOrderId,
      },
    };

    try {
      const qrCode = await razorpay.qrCode.create(options);

      const paymentRecord = await PaymentRepository.create({
        id: uuidv4(),
        salesOrderId: salesOrderId,
        amount: amount,
        currency: "INR",
        paymentMode: "UPI",
        paymentType: "QR",
        status: "CREATED",
        description: description,
        gatewayResponse: qrCode,
        addedById: userInfo.id || "",
        addedByName: userInfo.name || "",
      });

      if (salesOrderId) {
        await SalesOrderRepository.findOneAndUpdate(
          { id: salesOrderId },
          { $set: { paymentId: paymentRecord.id, paymentMode: "UPI" } },
          { useFindAndModify: false }
        );
      }

      return { status: true, qrCode, paymentRecord };
    } catch (error) {
      console.error("Razorpay QR creation error:", error);
      throw error;
    }
  }

  async createUPIPaymentLink(
    amount,
    customerName,
    customerEmail,
    customerContact,
    description = "UPI Payment",
    salesOrderId = "",
    userInfo = {}
  ) {
    const options = {
      amount: Math.round(amount * 100),
      currency: "INR",
      accept_partial: false,
      description: description,
      reminder_enable: true,
      notes: {
        payment_type: "UPI",
        salesOrderId: salesOrderId,
      },
    };

    if (customerName || customerEmail || customerContact) {
      options.customer = {};
      if (customerName) options.customer.name = customerName;
      if (customerEmail) options.customer.email = customerEmail;
      if (customerContact) options.customer.contact = customerContact;

      options.notify = {
        sms: !!customerContact,
        email: !!customerEmail,
      };
    }

    try {
      const paymentLink = await razorpay.paymentLink.create(options);

      const paymentRecord = await PaymentRepository.create({
        id: uuidv4(),
        salesOrderId: salesOrderId,
        amount: amount,
        currency: "INR",
        paymentMode: "UPI",
        paymentType: "UPI_LINK",
        status: "CREATED",
        description: description,
        customerDetails: {
          name: customerName || "",
          email: customerEmail || "",
          contact: customerContact || "",
        },
        gatewayResponse: paymentLink,
        addedById: userInfo.id || "",
        addedByName: userInfo.name || "",
      });

      if (salesOrderId) {
        await SalesOrderRepository.findOneAndUpdate(
          { id: salesOrderId },
          { $set: { paymentId: paymentRecord.id, paymentMode: "UPI" } },
          { useFindAndModify: false }
        );
      }

      return { status: true, paymentLink, paymentRecord };
    } catch (error) {
      console.error("Razorpay Payment Link creation error:", error);
      throw error;
    }
  }

  async generateInvoice(
    amount,
    customerName,
    customerEmail,
    customerContact,
    description = "Invoice Generation",
    salesOrderId = "",
    userInfo = {}
  ) {
    const options = {
      type: "invoice",
      description: description,
      line_items: [
        {
          name: "Item/Service Charge",
          description: description,
          amount: Math.round(amount * 100),
          currency: "INR",
          quantity: 1,
        },
      ],
      sms_notify: customerContact ? 1 : 0,
      email_notify: customerEmail ? 1 : 0,
      currency: "INR",

    };

    if (customerName || customerEmail || customerContact) {
      options.customer = {};
      if (customerName) options.customer.name = customerName;
      if (customerEmail) options.customer.email = customerEmail;
      if (customerContact) options.customer.contact = customerContact;
    }

    try {
      const invoice = await razorpay.invoices.create(options);

      const paymentRecord = await PaymentRepository.create({
        id: uuidv4(),
        salesOrderId: salesOrderId,
        amount: amount,
        currency: "INR",
        paymentMode: "Razorpay",
        paymentType: "INVOICE",
        status: "CREATED",
        description: description,
        customerDetails: {
          name: customerName || "",
          email: customerEmail || "",
          contact: customerContact || "",
        },
        gatewayResponse: invoice,
        addedById: userInfo.id || "",
        addedByName: userInfo.name || "",
      });

      if (salesOrderId) {
        await SalesOrderRepository.findOneAndUpdate(
          { id: salesOrderId },
          { $set: { paymentId: paymentRecord.id } },
          { useFindAndModify: false }
        );
      }

      return { status: true, invoice, paymentRecord };
    } catch (error) {
      console.error("Razorpay Invoice creation error:", error);
      throw error;
    }
  }

  async verifyWebhook(reqBody, signature, webhookSecret) {
    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(JSON.stringify(reqBody))
      .digest("hex");

    if (expectedSignature !== signature) {
      throw new Error("Invalid webhook signature");
    }

    const eventType = reqBody.event;
    const payload = reqBody.payload;

    console.log(`✅ Razorpay Webhook Verified: ${eventType}`);

    let razorpayOrderId = "";
    let razorpayPaymentId = "";
    let statusToUpdate = "";

    if (payload.payment && payload.payment.entity) {
      razorpayPaymentId = payload.payment.entity.id;
      razorpayOrderId = payload.payment.entity.order_id;
    } else if (payload.order && payload.order.entity) {
      razorpayOrderId = payload.order.entity.id;
    }

    switch (eventType) {
      case "payment.captured":
      case "order.paid":
      case "payment.link.paid":
      case "invoice.paid":
        statusToUpdate = "PAID";
        break;

      case "payment.authorized":
        statusToUpdate = "AUTHORIZED";
        break;

      case "invoice.partially_paid":
      case "payment.link.partially_paid":
        statusToUpdate = "PENDING";
        break;

      case "payment.failed":
      case "invoice.failed":
        statusToUpdate = "FAILED";
        break;

      case "invoice.expired":
      case "payment.link.expired":
        statusToUpdate = "EXPIRED";
        break;

      case "payment.link.cancelled":
        statusToUpdate = "CANCELLED";
        break;

      case "refund.processed":
        statusToUpdate = "REFUNDED";
        break;

      default:
        break;
    }

    if (statusToUpdate && (razorpayOrderId || razorpayPaymentId)) {
      const query = razorpayPaymentId
        ? { $or: [{ razorpayPaymentId }, { razorpayOrderId }] }
        : { razorpayOrderId };

      const paymentRecord = await PaymentRepository.findOneAndUpdate(
        query,
        {
          $set: {
            status: statusToUpdate,
            gatewayResponse: reqBody,
            lastUpdated: new Date(),
          },
        },
        { new: true, useFindAndModify: false }
      );

      if (paymentRecord && paymentRecord.salesOrderId) {
        const orderPaymentStatus =
          statusToUpdate === "PAID"
            ? "PAID"
            : statusToUpdate === "FAILED"
            ? "PENDING"
            : "PARTIAL";

        await SalesOrderRepository.findOneAndUpdate(
          { id: paymentRecord.salesOrderId },
          {
            $set: {
              paymentId: paymentRecord.id,
              paymentStatus: orderPaymentStatus,
            },
          },
          { useFindAndModify: false }
        );

        // Deduct inventory when payment is confirmed via webhook
        if (orderPaymentStatus === "PAID") {
          const inventoryResult = await new ProductDashboardService().deductInventoryOnSale(
            paymentRecord.salesOrderId,
            {} // webhook has no user context
          );
          if (!inventoryResult.status) {
            console.error(
              `[Webhook] Inventory deduction failed for order ${paymentRecord.salesOrderId}: ${inventoryResult.msg}`
            );
          }
        }
      }
    }

    return { status: "success", event: eventType };
  }

  async Get(query = {}) {
    const { size = 20, page = 1, search } = query;
    const limit = parseInt(size);
    const skip = (page - 1) * size;
    const filterQuery = { ...query };

    delete filterQuery.size;
    delete filterQuery.page;
    delete filterQuery.search;

    if (search) {
      filterQuery["$or"] = [
        { razorpayOrderId: { $regex: search, $options: "i" } },
        { razorpayPaymentId: { $regex: search, $options: "i" } },
        { salesOrderId: { $regex: search, $options: "i" } },
        { "customerDetails.name": { $regex: search, $options: "i" } },
      ];
    }

    const count = await PaymentRepository.find(filterQuery).countDocuments();
    const data = await PaymentRepository.find(filterQuery)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    return {
      status: true,
      msg: "Fetched successfully",
      data,
      total: count,
    };
  }

  async GetById(id) {
    const data = await PaymentRepository.findOne({
      $or: [{ id }, { razorpayPaymentId: id }, { razorpayOrderId: id }],
    });
    if (data) {
      return { status: true, msg: "Fetched successfully", data };
    }
    return { status: false, msg: "Payment record not found" };
  }
}

module.exports = PaymentService;