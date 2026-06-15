import { Product } from '@prisma/client';
import { ClienteMaisProduct } from '../../@types/external-db/cliente-mais-products';
import { internalDB_v2 } from '../../database/internal-db-v2';
import { IProductsRepository } from '../interfaces/i-products-repository';
import { internalDB } from '../../database/internal-db';

class ProductsRepository implements IProductsRepository {
  async create(product: ClienteMaisProduct): Promise<Product | null> {
    const createdProduct = await internalDB.product.upsert({
      where: { id: product.sistema_id },

      create: {
        id: product.sistema_id,
        nome: product.sistema_nome,
        chave: product.sistema_chave,
        index: product.sistema_index,
        iconBase64: product.sistema_icon,
        colorCode: product.sistema_cor,
        produtoAtivo: product.unid_atend_situacao.trim() === 'A',
        dataCadastro: product.sistema_data_cadastro,
        dataAtualizacao: product.sistema_data_atualizacao
      },

      update: {
        nome: product.sistema_nome,
        chave: product.sistema_chave,
        index: product.sistema_index,
        iconBase64: product.sistema_icon,
        colorCode: product.sistema_cor,
        produtoAtivo: product.unid_atend_situacao.trim() === 'A',
        dataCadastro: product.sistema_data_cadastro,
        dataAtualizacao: product.sistema_data_atualizacao
      },
    });

    return createdProduct;
  }

  async listProducts(): Promise<unknown[] | null> {
    const products = await internalDB_v2.table('products')
      .select('products.id', 'products.nome')
      .where('products.produto_ativo', true);

    return products;
  }

  async cleanProducts(): Promise<void> {
    await internalDB_v2.table('products').delete();
  }
}

export { ProductsRepository };
