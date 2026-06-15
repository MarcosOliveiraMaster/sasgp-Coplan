interface NewUserDTO {
  cpf: string,
  email?: string,
  nome?: string,
  senha?: string,
  cargo?: 'D' | 'SA' | 'SM' | 'PM' | 'FM'
}

export {NewUserDTO};