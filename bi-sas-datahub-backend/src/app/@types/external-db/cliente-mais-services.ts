interface ClienteMaisServices {
  atendimento_online_id: number | string,
  assunto_id: number,
  atendimento_online_nome: string,
  atendimento_online_cpf_cnpj: string,
  atendimento_online_email: string,
  atendimento_online_geracao: Date,
  atendimento_online_situacao: number,
  atendimento_online_tempo: string,
  atendimento_online_cliente_id: number,
  atendimento_online_avaliacao: number,
  atendimento_online_descricao: string;
  atendimento_online_ini_por: number;
  atendimento_online_vinc_por: number;
  atdo_online_concluido_em: Date;
  atendimento_online_analise_por: number;
  atendimento_online_dev_id: number;
  assunto_tipo: number;
  sistema_nome: string;
  sistema_id: number;
}

export { ClienteMaisServices };
