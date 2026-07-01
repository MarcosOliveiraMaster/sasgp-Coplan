import React, { useState, useDeferredValue } from 'react';
import { api } from '../../api/api';
import { useQuery } from 'react-query';
import { Modal } from 'react-bootstrap';
import { FiBarChart2 } from 'react-icons/fi';
import OsChartModal from '../osChartModal/OsChartModal';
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
		--data-table-library_grid-template-columns: max-content max-content max-content max-content max-content !important;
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

const StockOsModal = ({ show, onHide, type, initialDate, finalDate, channel, product, periodLabel }) => {
	const [search, setSearch] = useState('');
	const [actualPage, setActualPage] = useState(1);
	const [chartModalOpen, setChartModalOpen] = useState(false);
	const limitTable = 5;

	const label = `${periodLabel} — ${typeLabels[type] ?? type}`;

	const { data, isLoading, isFetching } = useQuery(
		['stockOsList', type, initialDate, finalDate, channel, product, actualPage, search],
		async ({ signal }) => {
			const params = new URLSearchParams({ type, initialDate, finalDate, page: String(actualPage), limit: String(limitTable) });
			if (channel) params.set('channel', channel);
			if (product) params.set('product', String(product));
			if (search) params.set('search', search);
			const response = await api.get(`/services/os/list?${params}`, { signal });
			return response.data;
		},
		{ enabled: show && !!type && !!initialDate && !!finalDate, keepPreviousData: true }
	);

	const tableNodes = { nodes: data?.data ?? [] };
	const deferredData = useDeferredValue(tableNodes);

	const pagination = usePagination(deferredData, { state: { page: 0, size: limitTable } });

	const theme = useTheme({
		BaseCell: `
			&:nth-of-type(1) { left: 0px; }
		`,
	});

	const formatDate = (dateStr) => {
		if (!dateStr) return '—';
		return new Date(dateStr).toLocaleDateString('pt-BR');
	};

	const handleSetPagination = (num) => {
		setActualPage(num);
	};

	const displayDate = (row) => {
		if (type === 'finished') return formatDate(row.data_finalizacao_atendimento);
		return formatDate(row.data_atendimento);
	};

	return (
		<>
		<Modal show={show} onHide={onHide} size='xl' className='back-blur' dialogClassName='w-max-content'>
			<Modal.Header closeButton>
				<Modal.Title>{label}</Modal.Title>
			</Modal.Header>
			<Modal.Body className='d-flex flex-column gap-2 overflow-hidden'>
				<div className='w-100 d-flex flex-wrap justify-content-between align-items-center mb-2'>
					<SearchboxServer setSearch={(v) => { setSearch(v); setActualPage(1); }} />
					<small className='text-muted'>
						{initialDate === finalDate ? initialDate : `${initialDate} – ${finalDate}`}
					</small>
				</div>

				<div className='position-relative'>
					{isFetching && (deferredData?.nodes ?? []).length === 0 && (
						<Skeleton fieldQuantity={5} isActive />
					)}

					{Array.isArray(deferredData?.nodes) && (
						<TableWrapper>
							<Table
								data={deferredData}
								pagination={pagination}
								theme={theme}
								className='table'
								role='grid'
							>
								{(tableList) => (
									<>
										<Header>
											<HeaderRow>
												<HeaderCell>OS</HeaderCell>
												<HeaderCell>Responsável</HeaderCell>
												<HeaderCell>Status</HeaderCell>
												<HeaderCell>Data</HeaderCell>
												<HeaderCell>Cliente</HeaderCell>
											</HeaderRow>
										</Header>
										<Body>
											{tableList.map((row) => (
												<Row key={row.id} item={row}>
													<Cell><strong>{row.id}</strong></Cell>
													<Cell>{row.nome_atendente ?? '—'}</Cell>
													<Cell>{row.situacao_atendimento ?? '—'}</Cell>
													<Cell>{displayDate(row)}</Cell>
													<Cell>{row.nome_cliente ?? '—'}</Cell>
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
					setPagination={handleSetPagination}
				/>
			</Modal.Body>
			<Modal.Footer className='d-flex justify-content-end py-2'>
				<button
					className='btn btn-outline-primary btn-sm d-flex align-items-center gap-2'
					onClick={() => setChartModalOpen(true)}
				>
					<FiBarChart2 size={16} />
					Visualizar em gráfico
				</button>
			</Modal.Footer>
		</Modal>

		<OsChartModal
			show={chartModalOpen}
			onHide={() => setChartModalOpen(false)}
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

export default StockOsModal;
