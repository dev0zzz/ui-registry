export type SalesMetaDto = {
  contractsCount: number
  customerCount: number
  incomeSum: number
  quantitySum: number
  margin: number
  grossProfit: number
  admCount: number
  admCountAll: number
  webshopCount: number
}

export type SalesSumRequest = {
  artikelNummer?: string
  adm?: string
  fakturenNummer?: string
  auftragsNummer?: string
  lskNummer?: string
  year: string
  month: string
  origin?: string
  supplierId?: string
  companyGroupId?: string
  searchText?: string
  id?: string
  Adm?: string
  Idm?: string
  printMediaIds?: string[]
  showAll?: boolean
  region?: string
  salesGroup?: string
}
