import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import ReactApexChart from 'react-apexcharts';
import OsDetailModal from '../osDetailModal/OsDetailModal';

const MOCK_RESPONSAVEL = [
  { name: 'Ana Paula Ferreira', value: 1340 },
  { name: 'Carlos Eduardo Lima', value: 980 },
  { name: 'Marcos Oliveira', value: 870 },
  { name: 'Juliana Souza', value: 760 },
  { name: 'Ricardo Alves', value: 620 },
  { name: 'Patrícia Costa', value: 540 },
  { name: 'Fernando Mendes', value: 430 },
  { name: 'Larissa Teixeira', value: 310 },
];

const MOCK_CLIENTE = [
  { name: 'Coplan Engenharia', value: 1580 },
  { name: 'Construtora Alfa', value: 1120 },
  { name: 'GBR Incorporações', value: 940 },
  { name: 'MR Projetos', value: 780 },
  { name: 'Sigma Construções', value: 650 },
  { name: 'Delta Empreendimentos', value: 490 },
  { name: 'Prime Obras', value: 370 },
];

const typeLabels = {
  new: 'Novos',
  finished: 'Finalizados',
  stock: 'Estoque',
  accumulated: 'Acumulado',
};

const formatMinutes = (totalMin) => {
  const min = Math.round(Number(totalMin) || 0);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
};

const OsTimeStudyModal = ({ show, onHide, type, initialDate, finalDate, channel, product, periodLabel }) => {
  const [groupBy, setGroupBy] = useState('responsavel');
  const [detailModal, setDetailModal] = useState({ open: false, name: '' });

  const chartData = groupBy === 'responsavel' ? MOCK_RESPONSAVEL : MOCK_CLIENTE;
  const names = chartData.map((d) => d.name);
  const values = chartData.map((d) => d.value);

  const chartOptions = {
    chart: {
      type: 'bar',
      toolbar: { show: false },
      events: {
        dataPointSelection: (_event, _ctx, config) => {
          const name = names[config.dataPointIndex];
          if (name) setDetailModal({ open: true, name });
        },
      },
    },
    plotOptions: {
      bar: {
        horizontal: true,
        borderRadius: 4,
        dataLabels: { position: 'right' },
      },
    },
    dataLabels: {
      enabled: true,
      offsetX: 6,
      style: { fontSize: '12px', colors: ['#333'] },
      formatter: (val) => formatMinutes(val),
    },
    xaxis: {
      categories: names,
      labels: {
        style: { fontSize: '12px' },
        formatter: (val) => formatMinutes(val),
      },
    },
    yaxis: {
      labels: {
        style: { fontSize: '12px' },
        maxWidth: 200,
      },
    },
    tooltip: {
      y: { formatter: (val) => formatMinutes(val) },
    },
    colors: ['#f6c23e'],
    grid: { borderColor: '#f1f1f1' },
  };

  const groupByLabel = groupBy === 'responsavel' ? 'Responsável' : 'Cliente';

  return (
    <>
      <Modal show={show} onHide={onHide} size='xl' className='back-blur'>
        <Modal.Header closeButton>
          <div className='d-flex flex-column gap-1'>
            <div className='d-flex align-items-center gap-2'>
              <span
                className='badge'
                style={{ background: '#f6c23e', color: '#856404', fontSize: '0.7rem' }}
              >
                Estudo de Tempo
              </span>
            </div>
            <Modal.Title style={{ fontSize: '1.1rem' }}>
              Tempo total por {groupByLabel} — {periodLabel}
            </Modal.Title>
            <small className='text-muted'>
              {typeLabels[type] ?? type} · Dados simulados para visualização
            </small>
          </div>
        </Modal.Header>

        <Modal.Body>
          <div className='d-flex justify-content-center mb-4'>
            <div className='d-flex rounded overflow-hidden border' style={{ width: 'fit-content' }}>
              <button
                className={`btn btn-sm px-4 py-2 rounded-0 border-0 ${groupBy === 'responsavel' ? 'btn-warning' : 'btn-light text-muted'}`}
                onClick={() => setGroupBy('responsavel')}
              >
                Responsável
              </button>
              <button
                className={`btn btn-sm px-4 py-2 rounded-0 border-0 ${groupBy === 'cliente' ? 'btn-warning' : 'btn-light text-muted'}`}
                onClick={() => setGroupBy('cliente')}
              >
                Cliente
              </button>
            </div>
          </div>

          <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
            <ReactApexChart
              options={chartOptions}
              series={[{ name: 'Tempo total', data: values }]}
              type='bar'
              height={Math.max(300, chartData.length * 48)}
            />
          </div>
          <p className='text-muted text-center mt-2' style={{ fontSize: '0.8rem' }}>
            Clique em uma barra para ver as OS vinculadas
          </p>
        </Modal.Body>
      </Modal>

      <OsDetailModal
        show={detailModal.open}
        onHide={() => setDetailModal({ open: false, name: '' })}
        groupBy={groupBy}
        name={detailModal.name}
        type={type}
        initialDate={initialDate}
        finalDate={finalDate}
        channel={channel}
        product={product}
        periodLabel={periodLabel}
      />
    </>
  );
};

export default OsTimeStudyModal;
