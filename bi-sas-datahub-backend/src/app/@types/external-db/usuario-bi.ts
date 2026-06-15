interface UsuarioBI {
  pessoa_id?: number
  pessoa_razao_social: string;
  usuario_atend_status: number;
  pessoa_cpf_cnpj: string;
  pessoa_email: string;
  usuario_id?: number;
  usuario_login: string;
  usuario_senha: string;
  usuario_troca_senha_data?: Date
  cargo?: string;
}

export { UsuarioBI };
