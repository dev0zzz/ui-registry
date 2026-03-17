// ============================================
// SHARED COLUMNS (ADM, IDM, Customer)
// ============================================

export {
  // Customer columns (55* = companyGroup icon)
  getCustomerEntityIcon,
  customerColumn,
  customerColumnWithField,
  // Company Group columns
  companyGroupColumn,
  // Employee columns
  admColumn,
  idmColumn,
  admColumnWithField,
  idmColumnWithField
} from './sharedColumns'

// ============================================
// ENTITY COLUMNS (Customer, Supplier, Contact, Department)
// ============================================

export {
  // Types
  type CustomerGridRow,
  type SupplierGridRow,
  type ContactGridRow,
  type DepartmentGridRow,
  type CreateSupplierColumnsOptions,
  type CreateContactColumnsOptions,
  type CreateDepartmentColumnsOptions,
  // Customer Columns
  createCustomerColumns,
  useCustomerColumns,
  customerFilters,
  CUSTOMER_STATUS_OPTIONS,
  CUSTOMER_LEVEL_OPTIONS,
  STATE_OPTIONS,
  // Supplier Columns
  baseSupplierColumns,
  createSupplierColumns,
  useSupplierColumns,
  supplierFilters,
  SUPPLIER_STATUS_OPTIONS,
  // Contact Columns
  baseContactColumns,
  createContactColumns,
  createContactActions,
  useContactColumns,
  contactFilters,
  CONTACT_STATUS_OPTIONS,
  // Department Columns
  baseDepartmentColumns,
  createDepartmentColumns,
  createDepartmentActions,
  departmentFilters
} from './entities'

// ============================================
// PRODUCT COLUMNS (Products, Variants, Sets, NotSold, PurchasedProducts, TopProducts)
// ============================================

export {
  // Types
  type ProductGridRow,
  type CreateProductColumnsOptions,
  type VariantGridRow,
  type CreateVariantColumnsOptions,
  type SetGridRow,
  type CreateSetColumnsOptions,
  type NotSoldGridRow,
  type CreateNotSoldColumnsOptions,
  type CreateNotSoldFiltersOptions,
  type PurchasedProductGridRow,
  type CreatePurchasedProductColumnsOptions,
  type TopProductGridRow,
  type CreateTopProductColumnsOptions,
  type CustomerPriceGridRow,
  type CreateCustomerPriceColumnsOptions,
  type CustomerDiscountGridRow,
  type CreateCustomerDiscountColumnsOptions,
  // Product Columns
  baseProductColumns,
  createProductColumns,
  createProductActions,
  productFilters,
  PRODUCT_STATUS_OPTIONS,
  INVENTORY_STATUS_OPTIONS,
  // Variant Columns
  baseVariantColumns,
  createVariantColumns,
  variantFilters,
  VARIANT_STATUS_OPTIONS,
  // Set Columns
  baseSetColumns,
  createSetColumns,
  setFilters,
  SET_STATUS_OPTIONS,
  // Not Sold Columns
  baseNotSoldColumns,
  createNotSoldColumns,
  notSoldFilters,
  createNotSoldFilters,
  NOT_SOLD_STATUS_OPTIONS,
  NOT_SOLD_MONTHS_OPTIONS,
  // Purchased Products Columns
  basePurchasedProductColumns,
  createPurchasedProductColumns,
  // Top Products Columns
  baseTopProductColumns,
  createTopProductColumns,
  topProductFilters,
  TOP_PRODUCT_SORT_OPTIONS,
  // Customer Prices Columns
  baseCustomerPriceColumns,
  createCustomerPriceColumns,
  customerPriceFilters,
  CUSTOMER_PRICE_TYPE_OPTIONS,
  CUSTOMER_PRICE_VALIDITY_OPTIONS,
  // Customer Discounts Columns
  baseCustomerDiscountColumns,
  createCustomerDiscountColumns,
  customerDiscountFilters,
  CUSTOMER_DISCOUNT_GROUP_TYPE_OPTIONS,
  CUSTOMER_DISCOUNT_VALIDITY_OPTIONS,
  // Backlog Columns
  type BacklogGridRow,
  type CreateBacklogColumnsOptions,
  baseBacklogColumns,
  createBacklogColumns,
  backlogFilters,
  BACKLOG_STATUS_OPTIONS,
  // Backlog Position Columns
  type BacklogPositionGridRow,
  type CreateBacklogPositionColumnsOptions,
  baseBacklogPositionColumns,
  createBacklogPositionColumns,
  backlogPositionFilters,
  BACKLOG_POSITION_STATUS_OPTIONS,
  // Vertreterlager Columns
  type VertreterlagerGridRow,
  type CreateVertreterlagerColumnsOptions,
  baseVertreterlagerColumns,
  createVertreterlagerColumns,
  vertreterlagerFilters,
  VERTRETERLAGER_STATUS_OPTIONS,
  // Article Revenue Columns (Artikelumsätze)
  type CustomerArticleRevenueGridRow,
  type CreateArticleRevenueColumnsOptions,
  baseArticleRevenueColumns,
  createArticleRevenueColumns
} from './products'

// ============================================
// TRANSACTION COLUMNS (Order, OrderPosition, Sales, Contract, SpiralOffer, SpiralOfferPosition)
// ============================================

export {
  // Types
  type OrderGridRow,
  type CreateOrderColumnsOptions,
  type OrderPositionGridRow,
  type CreateOrderPositionColumnsOptions,
  type SaleGridRow,
  type CreateSalesColumnsOptions,
  type ContractGridRow,
  type ContractPositionGridRow,
  type CreateContractColumnsOptions,
  type CreateContractPositionColumnsOptions,
  type SpiralOfferGridRow,
  type CreateSpiralOfferColumnsOptions,
  type SpiralOfferPositionGridRow,
  type CreateSpiralOfferPositionColumnsOptions,
  // Order Columns
  baseOrderColumns,
  createOrderColumns,
  orderFilters,
  ORDER_STATUS_OPTIONS,
  // Order Position Columns
  createOrderPositionColumns,
  // Sales Columns
  baseSalesColumns,
  createSalesColumns,
  salesFilters,
  ORIGIN_OPTIONS as SALES_ORIGIN_OPTIONS,
  // Contract Columns
  baseContractColumns,
  createContractColumns,
  createContractActions,
  baseContractPositionColumns,
  createContractPositionColumns,
  createContractPositionActions,
  contractFilters,
  contractPositionFilters,
  CONTRACT_STATUS_OPTIONS,
  CONTRACT_ORIGIN_OPTIONS,
  CONTRACT_POSITION_STATUS_OPTIONS,
  // Spiral Offer Columns
  baseSpiralOfferColumns,
  spiralOfferCustomerColumns,
  createSpiralOfferColumns,
  createSpiralOfferActions,
  spiralOfferFilters,
  OFFER_STATUS_OPTIONS,
  // Spiral Offer Position Columns
  baseSpiralOfferPositionColumns,
  spiralOfferPositionOriginPriceColumn as originPriceColumn,
  createSpiralOfferPositionColumns,
  createSpiralOfferPositionActions,
  spiralOfferPositionFilters,
  OFFER_POSITION_STATUS_OPTIONS,
  // Offer/Contract Detail Position Columns (client-data mode)
  type CreateOfferDetailPositionColumnsOptions,
  createOfferDetailPositionColumns
} from './transactions'

// ============================================
// EMPLOYEE COLUMNS (Employee, EmployeePresence, EmployeeDocuments, EmployeeChangeHistory)
// ============================================

export {
  // Types
  type EmployeeGridRow,
  type EmployeeChangeHistoryGridRow,
  type EmployeeChangeType,
  type CreateEmployeeColumnsOptions,
  type CreateEmployeeChangeHistoryColumnsOptions,
  type EmployeePresenceGridRow,
  type CreateEmployeePresenceColumnsOptions,
  type EmployeeDocumentGridRow,
  type EmployeeDocumentActionsParams,
  type CreateEmployeeDocumentColumnsOptions,
  // Employee Columns
  baseEmployeeColumns,
  createEmployeeColumns,
  createEmployeeActions,
  employeeFilters,
  EMPLOYEE_STATUS_OPTIONS,
  // Employee Change History Columns
  baseEmployeeChangeHistoryColumns,
  createEmployeeChangeHistoryColumns,
  employeeChangeHistoryFilters,
  EMPLOYEE_CHANGE_TYPE_OPTIONS,
  // Employee Presence Columns
  baseEmployeePresenceColumns,
  createEmployeePresenceColumns,
  createEmployeePresenceActions,
  employeePresenceFilters,
  EMPLOYEE_PRESENCE_STATUS_OPTIONS,
  // Employee Document Columns
  baseEmployeeDocumentColumns,
  createEmployeeDocumentColumns,
  employeeDocumentFilters,
  DOCUMENT_TYPE_OPTIONS
} from './employees'

// ============================================
// REPORTING COLUMNS (Performance, Campaign)
// ============================================

export {
  // Types - Performance
  type RegionPerformanceGridRow,
  type AdmPerformanceGridRow,
  type RmPerformanceGridRow,
  // Types - Campaign
  type CampaignCustomerGridRow,
  type NewCustomerGridRow,
  type CampaignFlagStatus,
  type CreateCampaignCustomerColumnsOptions,
  type CreateNewCustomerColumnsOptions,
  type CampaignCustomerActionsParams,
  type NewCustomerActionsParams,
  type CreateCampaignCustomerFiltersOptions,
  type CreateNewCustomerFiltersOptions,
  // Performance Columns
  createRegionPerformanceColumns,
  createAdmPerformanceColumns,
  createRmPerformanceColumns,
  regionPerformanceFilters,
  admPerformanceFilters,
  rmPerformanceFilters,
  // Campaign Customer Columns
  baseCampaignCustomerColumns,
  createCampaignCustomerColumns,
  createCampaignCustomerActions,
  createCampaignCustomerFilters,
  // New Customer Columns
  baseNewCustomerColumns,
  createNewCustomerColumns,
  createNewCustomerActions,
  createNewCustomerFilters,
  // Campaign Filter Options
  CAMPAIGN_FLAG_OPTIONS,
  CAMPAIGN_STATUS_DETAIL_OPTIONS
} from './reporting'

// ============================================
// WORKHOUR COLUMNS (WorkhourTracking, Absence, TimeTypes, NonWorkingDays, DailyWorkSummary, EmployeeContract)
// ============================================

export {
  // Types
  type WorkhourTrackingGridRow,
  type AbsenceGridRow,
  type AbsenceWorkflowStatus,
  type TimeTypeGridRow,
  type NonWorkingDayGridRow,
  type DailyWorkSummaryGridRow,
  type EmployeeContractGridRow,
  type MonthlyWorkSummaryGridRow,
  type DailyWorkSummaryMatrixGridRow,
  type CreateWorkhourTrackingColumnsOptions,
  type CreateAbsenceColumnsOptions,
  type CreateTimeTypeColumnsOptions,
  type CreateNonWorkingDayColumnsOptions,
  type CreateDailyWorkSummaryColumnsOptions,
  type CreateEmployeeContractColumnsOptions,
  type CreateMonthlyWorkSummaryColumnsOptions,
  type CreateDailyWorkSummaryMatrixColumnsOptions,
  // Workhour Tracking Columns
  baseWorkhourTrackingColumns,
  createWorkhourTrackingColumns,
  createWorkhourTrackingActions,
  workhourTrackingFilters,
  // Absence Columns
  baseAbsenceColumns,
  createAbsenceColumns,
  createAbsenceActions,
  absenceFilters,
  ABSENCE_WORKFLOW_STATUS_OPTIONS,
  // Time Type Columns
  baseTimeTypeColumns,
  createTimeTypeColumns,
  timeTypeFilters,
  TIME_TYPE_CATEGORY_OPTIONS,
  // Non-Working Day Columns
  baseNonWorkingDayColumns,
  createNonWorkingDayColumns,
  nonWorkingDayFilters,
  HOLIDAY_TYPE_OPTIONS,
  // Daily Work Summary Columns
  baseDailyWorkSummaryColumns,
  createDailyWorkSummaryColumns,
  createDailyWorkSummaryActions,
  dailyWorkSummaryFilters,
  ATTENDANCE_STATUS_OPTIONS,
  // Employee Contract Columns
  baseEmployeeContractColumns,
  createEmployeeContractColumns,
  createEmployeeContractActions,
  employeeContractFilters,
  CONTRACT_TYPE_OPTIONS,
  // Monthly Work Summary Columns
  baseMonthlyWorkSummaryColumns,
  createMonthlyWorkSummaryColumns,
  monthlyWorkSummaryFilters,
  // Daily Work Summary Matrix Columns
  baseDailyWorkSummaryMatrixColumns,
  createDailyWorkSummaryMatrixColumns,
  dailyWorkSummaryMatrixFilters,
  MONTH_OPTIONS,
  // Shared Options
  ACTIVE_STATUS_OPTIONS
} from './workhours'
