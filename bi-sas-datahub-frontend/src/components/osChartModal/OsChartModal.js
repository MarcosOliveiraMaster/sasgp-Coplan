import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import ReactApexChart from 'react-apexcharts';
import { api } from '../../api/api';
import { useQuery } from 'react-query';
import { FiClock } from 'react-icons/fi';
import OsDetailModal from '../osDetailModal/OsDetailModal';
import OsTimeStudyModal from '../osTimeStudyModal/OsTimeStudyModal';

const typeLabels = {
  new: 'Novos',
  finished: 'Finalizados',
  stock: 'Estoque',
  accumulated: 'Acumulado',
};

const OsChartModal = ({ show, onHide, type, initialDate, finalDate, channel, product, periodLabel }) => {
  const [groupBy, setGroupBy] = useState('responsavel');
  const [detailModal, setDetailModal] = useState({ open: false, name: '' });
  const [timeStudyOpen, setTimeStudyOpen] = useState(false);

  const { data, isLoading } = useQuery(
    ['osChartGroupBy', type, initialDate, finalDate, groupBy, channel, product],
    async ({ signal }) => {
      const params = new URLSearchParams({ type, initialDate, finalDate, groupBy });
      if (channel) params.set('channel', channel);
      if (product) params.set('product', String(product));
      const response = await api.get(`/services/os/group-by?${params}`, { signal });
      return response.data;
    },
    { enabled: show && !!type && !!initialDate && !!finalDate }
  );

  const chartData = Array.isArray(data) ? data : [];
  const names = chartData.map((d) => d.name ?? 'Não informado');
  const values = chartData.map((d) => Number(d.value));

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
    },
    xaxis: {
      categories: names,
      labels: { style: { fontSize: '12px' } },
    },
    yaxis: {
      labels: {
        style: { fontSize: '12px' },
        maxWidth: 200,
      },
    },
    tooltip: {
      y: { formatter: (val) => `${val} OS` },
    },
    colors: ['#4e73df'],
    grid: { borderColor: '#f1f1f1' },
  };

  const groupByLabel = groupBy === 'responsavel' ? 'Responsável' : 'Cliente';

  return (
    <>
      <Modal show={show} onHide={onHide} size='xl' className='back-blur'>
        <Modal.Header closeButton>
          <Modal.Title>
            {typeLabels[type] ?? type} por {groupByLabel} — {periodLabel}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className='d-flex justify-content-center mb-4'>
            <div className='d-flex rounded overflow-hidden border' style={{ width: 'fit-content' }}>
              <button
                className={`btn btn-sm px-4 py-2 rounded-0 border-0 ${groupBy === 'responsavel' ? 'btn-primary' : 'btn-light text-muted'}`}
                onClick={() => setGroupBy('responsavel')}
              >
                Responsável
              </button>
              <button
                className={`btn btn-sm px-4 py-2 rounded-0 border-0 ${groupBy === 'cliente' ? 'btn-primary' : 'btn-light text-muted'}`}
                onClick={() => setGroupBy('cliente')}
              >
                Cliente
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className='d-flex justify-content-center align-items-center' style={{ height: 300 }}>
              <div className='spinner-border text-primary' role='status' />
            </div>
          ) : chartData.length === 0 ? (
            <div className='text-center text-muted py-5'>
              Nenhum dado encontrado para este período.
            </div>
          ) : (
            <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              <ReactApexChart
                options={chartOptions}
                series={[{ name: 'OS', data: values }]}
                type='bar'
                height={Math.max(300, chartData.length * 36)}
              />
            </div>
          )}

          {chartData.length > 0 && (
            <p className='text-muted text-center mt-2' style={{ fontSize: '0.8rem' }}>
              Clique em uma barra para ver as OS vinculadas
            </p>
          )}
        </Modal.Body>

        <Modal.Footer className='d-flex justify-content-end py-2'>
          <button
            className='btn btn-outline-warning btn-sm d-flex align-items-center gap-2'
            onClick={() => setTimeStudyOpen(true)}
          >
            <FiClock size={16} />
            Estudo de Tempo
          </button>
        </Modal.Footer>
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

      <OsTimeStudyModal
        show={timeStudyOpen}
        onHide={() => setTimeStudyOpen(false)}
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

export default OsChartModal;
