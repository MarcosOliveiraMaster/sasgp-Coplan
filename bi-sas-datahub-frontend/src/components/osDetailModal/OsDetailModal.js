import React, { useState, useDeferredValue } from 'react';
import { Modal, Badge } from 'react-bootstrap';
import { api } from '../../api/api';
import { useQuery } from 'react-query';
import { useTheme } from '@table-library/react-table-library/theme';
import { usePagination } from '@table-library/react-table-library/pagination';
import {
  Table,
  Header,
  HeaderRow,
  Body,
  Row,
  HeaderCell,
  Cell,
} from '@table-library/react-table-library/table';
import styled from 'styled-components';
import SearchboxServer from '../searchboxServer/searchboxServer';
import { ServerPagination } from '../table/serverPagination';
import { Skeleton } from '../table/skeleton';

const TableWrapper = styled.div`
  table {
    --data-table-library_grid-template-columns: max-content max-content max-content max-content !important;
  }
  td {
    max-width: 400px;
    text-align: center;
    white-space: wrap;
  }
`;

const typeLabels = {
  new: 'Novos',
  finished: 'Finalizados',
  stock: 'Estoque',
  accumulated: 'Acumulado',
};

const OsDetailModal = ({ show, onHide, groupBy, name, type, initialDate, finalDate, channel, product, periodLabel }) => {
  const [search, setSearch] = useState('');
  const [actualPage, setActualPage] = useState(1);
  const limitTable = 8;

  const { data, isLoading, isFetching } = useQuery(
    ['osDetailModal', groupBy, name, type, initialDate, finalDate, channel, product, actualPage, search],
    async ({ signal }) => {
      const params = new URLSearchParams({
        type,
        initialDate,
        finalDate,
        page: String(actualPage),
        limit: String(limitTable),
      });
      if (channel) params.set('channel', channel);
      if (product) params.set('product', String(product));
      if (search) params.set('search', search);
      if (groupBy === 'responsavel') params.set('atendente', name);
      if (groupBy === 'cliente') params.set('cliente', name);
      const response = await api.get(`/services/os/list?${params}`, { signal });
      return response.data;
    },
    { enabled: show && !!name && !!type && !!initialDate && !!finalDate, keepPreviousData: true }
  );

  const tableNodes = { nodes: data?.data ?? [] };
  const deferredData = useDeferredValue(tableNodes);
  const pagination = usePagination(deferredData, { state: { page: 0, size: limitTable } });

  const theme = useTheme({
    BaseCell: `&:nth-of-type(1) { left: 0px; }`,
  });

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('pt-BR');
  };

  const displayDate = (row) => {
    if (type === 'finished') return formatDate(row.data_finalizacao_atendimento);
    return formatDate(row.data_atendimento);
  };

  const groupByLabel = groupBy === 'responsavel' ? 'Responsável' : 'Cliente';
  const title = `${name} — ${typeLabels[type] ?? type}`;

  return (
    <Modal show={show} onHide={onHide} size='xl' className='back-blur' dialogClassName='w-max-content'>
      <Modal.Header closeButton style={{ borderBottom: '2px solid #e9ecef' }}>
        <div className='d-flex flex-column gap-1'>
          <div className='d-flex align-items-center gap-2'>
            <span className='text-muted' style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {groupByLabel}
            </span>
            <Badge bg='secondary' style={{ fontSize: '0.7rem' }}>{typeLabels[type] ?? type}</Badge>
          </div>
          <Modal.Title style={{ fontSize: '1.1rem' }}>{name}</Modal.Title>
          <small className='text-muted'>
            {periodLabel}{initialDate !== finalDate ? ` · ${initialDate} – ${finalDate}` : ` · ${initialDate}`}
          </small>
        </div>
      </Modal.Header>

      <Modal.Body className='d-flex flex-column gap-2 overflow-hidden'>
        <div className='w-100 d-flex flex-wrap justify-content-between align-items-center mb-1'>
          <SearchboxServer setSearch={(v) => { setSearch(v); setActualPage(1); }} />
          {data?.total != null && (
            <span className='text-muted' style={{ fontSize: '0.85rem' }}>
              <strong>{data.total}</strong> OS encontrada{data.total !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        <div className='position-relative'>
          {isFetching && (deferredData?.nodes ?? []).length === 0 && (
            <Skeleton fieldQuantity={4} isActive />
          )}

          {Array.isArray(deferredData?.nodes) && (
            <TableWrapper>
              <Table data={deferredData} pagination={pagination} theme={theme} className='table' role='grid'>
                {(tableList) => (
                  <>
                    <Header>
                      <HeaderRow>
                        <HeaderCell>OS</HeaderCell>
                        {groupBy === 'responsavel' && <HeaderCell>Cliente</HeaderCell>}
                        {groupBy === 'cliente' && <HeaderCell>Responsável</HeaderCell>}
                        <HeaderCell>Status</HeaderCell>
                        <HeaderCell>Data</HeaderCell>
                      </HeaderRow>
                    </Header>
                    <Body>
                      {tableList.map((row) => (
                        <Row key={row.id} item={row}>
                          <Cell><strong>{row.id}</strong></Cell>
                          {groupBy === 'responsavel' && <Cell>{row.nome_cliente ?? '—'}</Cell>}
                          {groupBy === 'cliente' && <Cell>{row.nome_atendente ?? '—'}</Cell>}
                          <Cell>{row.situacao_atendimento ?? '—'}</Cell>
                          <Cell>{displayDate(row)}</Cell>
                        </Row>
                      ))}
                    </Body>
                  </>
                )}
              </Table>
            </TableWrapper>
          )}
        </div>

        <ServerPagination
          data={deferredData}
          totalData={data?.total ?? 0}
          pagination={pagination}
          actualPage={actualPage}
          setPagination={setActualPage}
        />
      </Modal.Body>
    </Modal>
  );
};

export default OsDetailModal;
