interface externalDbServices {
  id: number;
  created_at?: Date;
  updated_at?: Date;
  deleted_at?: Date;
  source?: string;
  ext_id?: string;
  setor?: string;
  setor_id?: number;
  agente?: string;
  agente_id?: number;
  cliente?: string;
  cliente_id?: number;
  tipo?: string;
  data?: Date;
  situacao?: string;
  data_fim?: Date;
  respondida?: boolean;
  nota?: number;
  duracao?: number;
  espera?: number;
  situacao_desc?: string;
}

export { externalDbServices };
