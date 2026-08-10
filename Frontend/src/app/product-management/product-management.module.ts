import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';

import { ProductManagementRoutingModule } from './product-management-routing.module';
import { CategoryComponent } from './category/category.component';
import { SubCategoryComponent } from './sub-category/sub-category.component';
import { BrandComponent } from './brand/brand.component';
import { ProductComponent } from './product/product.component';
import { ProductVariantComponent } from './product-variant/product-variant.component';
import { RegionalPricesComponent } from './regional-prices/regional-prices.component';
import { WarehouseComponent } from './warehouse/warehouse.component';
import { ProductInventoryComponent } from './product-inventory/product-inventory.component';
import { StockReceiptItemComponent } from './stock-receipt-item/stock-receipt-item.component';
import { StockReceiptComponent } from './stock-receipt/stock-receipt.component';
import { ProductBatchComponent } from './product-batch/product-batch.component';

@NgModule({
  declarations: [
    CategoryComponent,
    SubCategoryComponent,
    BrandComponent,
    ProductComponent,
    ProductVariantComponent,
    RegionalPricesComponent,
    WarehouseComponent,
    ProductInventoryComponent,
    StockReceiptItemComponent,
    StockReceiptComponent,
    ProductBatchComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatTableModule,
    ProductManagementRoutingModule
  ]
})
export class ProductManagementModule { }
