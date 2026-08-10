import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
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
import { AuthGuard } from '../auth.guard';

const routes: Routes = [
  {
    path: 'category',
    component: CategoryComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'sub-category',
    component: SubCategoryComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'brand',
    component: BrandComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'product',
    component: ProductComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'product-variant',
    component: ProductVariantComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'regional-prices',
    component: RegionalPricesComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'warehouse',
    component: WarehouseComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'product-inventory',
    component: ProductInventoryComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'stock-receipt-item',
    component: StockReceiptItemComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'stock-receipt',
    component: StockReceiptComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'product-batch',
    component: ProductBatchComponent,
    canActivate: [AuthGuard]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProductManagementRoutingModule { }
