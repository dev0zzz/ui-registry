import { GlobalResponse } from '@/api/dtos'
import { customerService } from '@/api/services/customer.service'
import { productService } from '@/api/services/product.service'
import { supplierService } from '@/api/services/supplier.service'
import { AxiosResponse } from 'axios'
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { toast } from 'react-toastify'

type EntityType = 'customer' | 'supplier' | 'product'
const ENTITIES: {
  [key: string]: {
    request: (id: string) => Promise<AxiosResponse<GlobalResponse<unknown>, unknown>>
    title: string
  }
} = {
  customer: {
    request: customerService.get,
    title: 'Kunde'
  },
  supplier: {
    request: supplierService.get,
    title: 'Lieferant'
  },
  product: {
    request: productService.getDetails,
    title: 'Produkt'
  }
}

const withDelay = <T,>(promise: Promise<T>, ms: number): Promise<T> =>
  new Promise<T>((resolve, reject) => {
    promise
      .then((result) => setTimeout(() => resolve(result), ms))
      .catch((error) => setTimeout(() => reject(error), ms))
  })
export const useDirectHitNavigation =
  (entity: EntityType, router: AppRouterInstance) =>
  async (e: React.KeyboardEvent<HTMLInputElement>): Promise<void> => {
    if (e.key !== 'Enter') return
    const id = e.currentTarget.value.trim()
    const { request, title } = ENTITIES[entity]
    if (entity != 'product' && !/^\d+$/.test(id)) {
      toast.warning(`${title} ID must be numeric.`)
      return
    }
    toast
      .promise(withDelay(request(id), 500), {
        pending: `Lade ${title}…`,
        error: `${title} nicht gefunden`
      })
      .then((resp) => {
        if (!resp.data.success) {
          return toast.error(`${title} nicht gefunden`)
        }
        if (resp.data?.success) router.push(`info/${entity}/${id}`)
      })
  }
