const mongoose = require("mongoose");

const StockReceiptService = require("./stockReceipt-service");
const StockReceiptItemService = require("./stockReceiptItem-service");
const ProductInventoryService = require("./productInventory-service");
const ProductBatchService = require("./productBatch-service");
const StockMovementService = require("./stockMovement-service");
const StockReceipt = require("../database/models/stockReceipt");
const StockReceiptItem = require("../database/models/stockReceiptItem");
const ProductBatch = require("../database/models/productBatch");
const ProductVariant = require("../database/models/productVariant");
const ProductInventory = require("../database/models/productInventory");

const { v4: uuidv4 } = require("uuid");

const validate = (response) => {
  if (!response.status) {
    throw new Error(response.msg);
  }

  return response.data;
};
class Service {
  async StockEntry(userInputs) {
    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      const {
        supplierName,
        invoiceNumber,
        invoiceDate,
        receivedDate,
        warehouseId,
        remarks,
        addedById,
        addedByName,
        items,
      } = userInputs;

      const receipt = validate(
        await new StockReceiptService().Create(
          {
            id: uuidv4(),
            supplierName,
            invoiceNumber,
            invoiceDate,
            receivedDate,
            warehouseId,
            remarks,
            addedById,
            addedByName,
          },
          undefined,
          session,
        ),
      );
      for (const item of items) {
        const variant = await ProductVariant.findOne({
          id: item.productVariantId,
        }).session(session);

        if (!variant) {
          throw new Error("Product Variant not found.");
        }

        const productId = variant.productId;

        const receiptItem = validate(
          await new StockReceiptItemService().Create(
            {
              id: uuidv4(),
              stockReceiptId: receipt.id,
              productId,
              productVariantId: item.productVariantId,
              quantityReceived: item.quantityReceived,
              purchasePrice: item.purchasePrice,
              totalAmount: item.totalAmount,
              remarks: remarks,
              addedById,
              addedByName,
            },
            undefined,
            session,
          ),
        );
        let inventory = await ProductInventory.findOne({
          warehouseId,
          productVariantId: item.productVariantId,
        }).session(session);

        let previousStock = 0;
        if (inventory) {
          previousStock = inventory.availableStock;
          inventory.availableStock += item.quantityReceived;
          inventory.updatedById = addedById;
          inventory.updatedByName = addedByName;
          inventory.lastUpdated = new Date();
          await inventory.save({ session });
        } else {
          inventory = validate(
            await new ProductInventoryService().Create(
              {
                id: uuidv4(),
                warehouseId,
                productId,
                productVariantId: item.productVariantId,
                availableStock: item.quantityReceived,
                reservedStock: 0,
                damagedStock: 0,
                expiredStock: 0,
                minimumStock: 0,
                addedById,
                addedByName,
              },
              undefined,
              session,
            ),
          );
        }

        const currentStock = previousStock + item.quantityReceived;

        const batch = validate(
          await new ProductBatchService().Create(
            {
              id: uuidv4(),
              stockReceiptItemId: receiptItem.id,
              inventoryId: inventory.id,
              productId,
              productVariantId: item.productVariantId,
              batchNumber: item.batchNumber,
              manufacturingDate: item.manufacturingDate,
              expiryDate: item.expiryDate,
              receivedQuantity: item.quantityReceived,
              availableQuantity: item.quantityReceived,
              addedById,
              addedByName,
            },
            undefined,
            session,
          ),
        );
        validate(
          await new StockMovementService().Create(
            {
              id: uuidv4(),
              warehouseId,
              inventoryId: inventory.id,
              productId,
              productVariantId: item.productVariantId,
              productBatchId: batch.id,
              movementType: "PURCHASE",
              quantity: item.quantityReceived,
              previousStock,
              currentStock,
              referenceType: "STOCK_RECEIPT",
              referenceId: receipt.id,
              remarks: "Stock received into warehouse",
              movementDate: receivedDate,
              addedById,
              addedByName,
            },
            undefined,
            session,
          ),
        );
      }
      await session.commitTransaction();

      return {
        status: true,
        msg: "Stock entry completed successfully.",
        data: receipt,
      };
    } catch (error) {
      await session.abortTransaction();
      return {
        status: false,
        msg: error.message,
      };
    } finally {
      session.endSession();
    }
  }
  async UpdateStockEntry(receiptId, userInputs) {
    const session = await mongoose.startSession();
    try {
      session.startTransaction();
      const {
        supplierName,
        invoiceNumber,
        invoiceDate,
        receivedDate,
        warehouseId,
        remarks,
        updatedById,
        updatedByName,
        items,
      } = userInputs;

      const existingReceipt = await StockReceipt.findOne({
        id: receiptId,
      }).session(session);

      if (!existingReceipt) {
        throw new Error("Stock Receipt not found.");
      }

      const receipt = validate(
        await new StockReceiptService().Create(
          {
            supplierName,
            invoiceNumber,
            invoiceDate,
            receivedDate,
            warehouseId,
            remarks,
            updatedById,
            updatedByName,
          },
          receiptId,
          session,
        ),
      );

      for (const item of items) {
        const variant = await ProductVariant.findOne({
          id: item.productVariantId,
        }).session(session);

        if (!variant) {
          throw new Error("Product Variant not found.");
        }

        const productId = variant.productId;

        const existingReceiptItem = await StockReceiptItem.findOne({
          stockReceiptId: receiptId,
          productVariantId: item.productVariantId,
        }).session(session);

        if (!existingReceiptItem) {
          throw new Error(
            `Receipt Item not found for Variant ${item.productVariantId}`,
          );
        }

        validate(
          await new StockReceiptItemService().Create(
            {
              stockReceiptId: receiptId,
              productId,
              productVariantId: item.productVariantId,
              quantityReceived: item.quantityReceived,
              purchasePrice: item.purchasePrice,
              totalAmount: item.totalAmount,
              remarks,
              updatedById,
              updatedByName,
            },
            existingReceiptItem.id,
            session,
          ),
        );
        const difference =
          item.quantityReceived - existingReceiptItem.quantityReceived;

        if (difference === 0) {
          continue;
        }

        const inventory = await ProductInventory.findOne({
          warehouseId,
          productVariantId: item.productVariantId,
        }).session(session);

        if (!inventory) {
          throw new Error("Inventory not found.");
        }

        const previousStock = inventory.availableStock;
        const currentStock = previousStock + difference;

        if (currentStock < 0) {
          throw new Error(
            `Insufficient inventory for Variant ${item.productVariantId}`,
          );
        }

        validate(
          await new ProductInventoryService().Create(
            {
              warehouseId,
              productId,
              productVariantId: item.productVariantId,
              availableStock: currentStock,
              reservedStock: inventory.reservedStock,
              damagedStock: inventory.damagedStock,
              expiredStock: inventory.expiredStock,
              minimumStock: inventory.minimumStock,
              updatedById,
              updatedByName,
            },
            inventory.id,
            session,
          ),
        );

        const batch = await ProductBatch.findOne({
          stockReceiptItemId: existingReceiptItem.id,
        }).session(session);

        if (!batch) {
          throw new Error("Product Batch not found.");
        }

        if (batch.availableQuantity !== batch.receivedQuantity) {
          throw new Error(
            `Cannot update stock for Batch ${batch.batchNumber}. Some quantity has already been sold.`,
          );
        }

        const updatedReceivedQuantity = batch.receivedQuantity + difference;

        const updatedAvailableQuantity = batch.availableQuantity + difference;

        if (updatedReceivedQuantity < 0 || updatedAvailableQuantity < 0) {
          throw new Error(`Invalid batch quantity for ${batch.batchNumber}`);
        }
        
        validate(
          await new ProductBatchService().Create(
            {
              stockReceiptItemId: existingReceiptItem.id,
              inventoryId: inventory.id,
              productId,
              productVariantId: item.productVariantId,
              batchNumber: item.batchNumber,
              manufacturingDate: item.manufacturingDate,
              expiryDate: item.expiryDate,
              receivedQuantity: updatedReceivedQuantity,
              availableQuantity: updatedAvailableQuantity,
              updatedById,
              updatedByName,
            },
            batch.id,
            session,
          ),
        );


        validate(
          await new StockMovementService().Create(
            {
              id: uuidv4(),
              warehouseId,
              inventoryId: inventory.id,
              productId,
              productVariantId: item.productVariantId,
              productBatchId: batch.id,
              movementType: "ADJUSTMENT",
              quantity: Math.abs(difference),
              previousStock,
              currentStock,
              referenceType: "STOCK_RECEIPT",
              referenceId: receiptId,
              remarks: "Stock Receipt Updated",
              movementDate: new Date(),
              addedById: updatedById,
              addedByName: updatedByName,
            },
            undefined,
            session,
          ),
        );
      } 

      await session.commitTransaction();

      return {
        status: true,
        msg: "Stock Entry updated successfully.",
        data: receipt,
      };
    } catch (error) {
      await session.abortTransaction();

      return {
        status: false,
        msg: error.message,
      };
    } finally {

      session.endSession();
    }
  }
}

module.exports = Service;
