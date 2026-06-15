function toISOString() {
  // Função para adicionar zeros à esquerda para garantir dois dígitos
  function padZero(number: number) {
    return number < 10 ? `0${number}` : `${number}`;
  }

  // Obter a data e hora atual
  const dataHoraAtual = new Date();

  // Obter componentes da data e hora
  const ano = dataHoraAtual.getFullYear();
  const mes = padZero(dataHoraAtual.getMonth() + 1); // Mês é base 0
  const dia = padZero(dataHoraAtual.getDate());
  const hora = padZero(0);
  const minuto = padZero(0);
  const segundo = padZero(0);

  // Construir a string no formato ISO 8601
  const dataHoraISO8601 = `${ano}-${mes}-${dia}T${hora}:${minuto}:${segundo}.000Z`;

  return dataHoraISO8601;
}

export { toISOString };
