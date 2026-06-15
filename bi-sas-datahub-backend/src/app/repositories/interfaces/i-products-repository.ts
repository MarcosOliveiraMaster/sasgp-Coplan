import { Product } from '@prisma/client';
import { ClienteMaisProduct } from '../../@types/external-db/cliente-mais-products';

interface IProductsRepository {
  create(product: ClienteMaisProduct): Promise<Product | null>
  listProducts(): Promise<unknown[] | null>
  cleanProducts(): Promise<void>
}

export { IProductsRepository };
