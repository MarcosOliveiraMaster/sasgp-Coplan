import React, { useState, useEffect, memo, useMemo, useCallback, useRef } from 'react';
import { api } from '../../api/api';
//hooks
import { useQuery } from 'react-query';
//charts
import Chart from 'react-apexcharts';
import columnLineData from '../../utils/charts/columnLineData';
//pseudoTypes
// import { productTypes } from '../../utils/types/productTypes';
// AOS animation
import AOS from 'aos';
import 'aos';
import '../../../node_modules/aos/dist/aos.css';
//components
import { Button, Col, Dropdown, Spinner } from 'react-bootstrap';
import CustomTooltip from '../customTooltip/CustomTooltip';
import ReactPlaceholder from 'react-placeholder';
import { useDebounce, useSessionStorage } from '@uidotdev/usehooks';
import StockOsModal from '../stockOsModal/StockOsModal';

const MONTH_ABBREVS = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const FULL_MONTHS = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

const getDateRange = (categoryValue, dateFilter) => {
	const pad = (n) => String(n).padStart(2, '0');
	if (/^\d{4}$/.test(dateFilter)) {
		const monthIdx = MONTH_ABBREVS.indexOf(String(categoryValue));
		if (monthIdx < 0) return null;
		const year = parseInt(dateFilter);
		const month = monthIdx + 1;
		const lastDay = new Date(year, month, 0).getDate();
		return { initialDate: `${year}-${pad(month)}-01`, finalDate: `${year}-${pad(month)}-${pad(lastDay)}` };
	}
	if (dateFilter === 'Semanal') {
		const d = new Date(Number(categoryValue));
		const s = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
		return { initialDate: s, finalDate: s };
	}
	if (dateFilter === 'Últimos anos') {
		return { initialDate: `${categoryValue}-01-01`, finalDate: `${categoryValue}-12-31` };
	}
	// Mensal: 'YYYY-MM-DD'
	const s = String(categoryValue);
	return { initialDate: s, finalDate: s };
};

const formatCategoryLabel = (categoryValue, dateFilter) => {
	if (/^\d{4}$/.test(dateFilter)) {
		const idx = MONTH_ABBREVS.indexOf(String(categoryValue));
		return idx >= 0 ? `${FULL_MONTHS[idx]} ${dateFilter}` : String(categoryValue);
	}
	if (dateFilter === 'Semanal') {
		return new Date(Number(categoryValue)).toLocaleDateString('pt-BR');
	}
	if (dateFilter === 'Últimos anos') return String(categoryValue);
	const [y, m, d] = String(categoryValue).split('-');
	return new Date(parseInt(y), parseInt(m)-1, parseInt(d)).toLocaleDateString('pt-BR');
};

const SERIES_META = [
	{ key: 'stock', label: 'Estoque', color: 'var(--bs-orange)' },
	{ key: 'accumulated', label: 'Acumulado', color: 'var(--bs-yellow)' },
	{ key: 'new', label: 'Novos', color: 'var(--bs-primary)' },
	{ key: 'finished', label: 'Finalizados', color: 'var(--bs-info)' },
];

const chartTypes = {
	Semanal: 7,
	Anual: 12,
};

const StockByYear = memo((props) => {
	//Charts filters
	const [dateFilter, setDateFilter] = useState(`${new Date().getFullYear()}`);
	const [fixedPeriod, setFixedPeriod] = useState('');
	const [filtersColumnLineChart, setFiltersColumnLineChart] = useState({});
	const [channelFilter, setChannelFilter] = useState('Todos');
	const [productFilter, setProductFilter] = useState('Todos');
	const [productTypes, setProductTypes] = useState({});

	// Click tooltip + modal state
	const [hoveredInfo, setHoveredInfo] = useState(null);
	const [modalConfig, setModalConfig] = useState(null);
	const chartDataRef = useRef({ estoque: [], acumulado: [], novos: [], finalizados: [], categories: [], dateFilter: '' });
	const chartEventsRef = useRef({});
	const containerRef = useRef(null);

	//queries
	const { data: productTypesVar, error } = useQuery('productTypesServicesOver', async () => {
		const response = await api.get('/products');
		setProductTypes(response.data);
	});

	const {
		data: newXFinished,
		refetch: refetchNewXFinished,
		isLoading: newXFinishedIsLoading,
		isFetching: newXFinishedIsFetching,
	} = useQuery(['newXFinished'], {
		queryFn: async () => {
			//convertendo objeto em string params para requisição
			var str = '';
			for (let index = 0; index < Object.keys(filtersColumnLineChart).length; index++) {
				const obj = Object.entries(filtersColumnLineChart)[index];
				str = str.concat(obj.toString().replace(',', '=') + '&');
			}
			//requisição
			const response = await api.get(
				`/services/new_vs_finished?year=${dateFilter.includes('20') ? dateFilter : '2024'}&${str}`
			);

			return response?.data;
		},
		onError: (err) => console.log(err),
	});
	const debouncedChart = useDebounce(newXFinished, 100);

	const applyDateFilters = useCallback(
		(last7Days, last30Days, last12Months, last3Years, servicesQuantityByMonth) => {
			if (!newXFinished) return { series: [], data: [] };

			const allServices = {
				Semanal: newXFinished[last7Days],
				Mensal: newXFinished[last30Days],
				Anual: newXFinished[last12Months],
				'Últimos anos': newXFinished[last3Years],
			};

			var servicesFiltered = newXFinished[servicesQuantityByMonth].map((data) => {
				if (new Date(data.date).getUTCFullYear() == dateFilter) {
					return data;
				}
			});
			let servicesTemplate = [];
			if (dateFilter.includes('20')) {
				let servicesTemplate = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

				var servicesFiltered = newXFinished[servicesQuantityByMonth].map((data) => {
					if (new Date(data.date).getUTCFullYear() == dateFilter) {
						return data;
					}
				});

				for (const key in servicesFiltered) {
					const month = servicesFiltered[key];
					servicesTemplate[new Date(month?.date).getUTCMonth()] = month?.quantity;
				}

				const categoryDays = [
					'Jan',
					'Fev',
					'Mar',
					'Abr',
					'Mai',
					'Jun',
					'Jul',
					'Ago',
					'Set',
					'Out',
					'Nov',
					'Dez',
				];

				return { series: categoryDays, data: servicesTemplate };
			} else if (dateFilter === 'Últimos anos') {
				var servicesFiltered = allServices[dateFilter].map((data) => {
					if (new Date(data.date).getUTCFullYear() === new Date().getUTCFullYear()) {
						return data;
					}
				});
				servicesTemplate = [];

				servicesTemplate = allServices[dateFilter].map((entry) => entry.quantity);

				servicesFiltered = allServices[dateFilter].map((entry) =>
					new Date(entry.date).getUTCFullYear()
				);

				return { series: servicesFiltered, data: servicesTemplate.reverse() };
			} else if (dateFilter === 'Semanal') {
				const today = new Date();

				var days = [];
				// Calcular a data há 7 dias
				var seteDiasAtras = new Date();
				seteDiasAtras.setDate(today.getUTCDate() - 7);

				// Imprimir os últimos 7 dias
				for (var i = 0; i < 7; i++) {
					const day = new Date(seteDiasAtras);
					day.setDate(seteDiasAtras.getUTCDate() + i);
					days.push({ quantity: 0, date: day });
				}

				days.map((day) => {
					allServices[dateFilter].forEach((element) => {
						if (
							day.date.getUTCMonth() === new Date(element.date).getUTCMonth() &&
							day.date.getUTCDate() + 1 === new Date(element.date).getUTCDate()
						) {
							day.quantity = element.quantity;
						}
					});
				});

				return {
					series: days.map((day) => day.date.setDate(day.date.getUTCDate())),
					data: days.map((day) => day.quantity),
				};
			} else {
				// Converter as strings de data para objetos Date
				const dateObjects = allServices[dateFilter].map((item) => ({
					...item,
					date: new Date(item.date),
				}));

				// Obter a data mais recente e a mais antiga na lista
				const minDate = new Date(Math.min(...dateObjects.map((item) => item.date)));
				const maxDate = new Date(Math.max(...dateObjects.map((item) => item.date)));

				// Criar uma lista de todas as datas no intervalo
				const allDates = [];
				for (
					let currentDate = minDate;
					currentDate <= maxDate;
					currentDate.setDate(currentDate.getDate() + 1)
				) {
					allDates.push(new Date(currentDate));
				}

				// Criar um objeto com as datas existentes e suas quantidades correspondentes
				const existingDates = dateObjects.reduce((acc, item) => {
					acc[item.date.toISOString().split('T')[0]] = item.quantity;
					return acc;
				}, {});

				// Preencher as datas faltantes com quantidade zero
				const filledData = allDates.map((date) => ({
					date: date.toISOString().split('T')[0],
					quantity: existingDates[date.toISOString().split('T')[0]] || 0,
				}));

				return {
					series: filledData.map((day) => day.date),
					data: filledData.map((day) => day.quantity),
				};
			}
		},
		[newXFinished, fixedPeriod]
	);

	const handleChangeProduct = (filter) => {
		const filterArr = Object.entries(filter)[0];
		let filters = filtersColumnLineChart;

		setProductFilter(productTypes[Object.values(filter)[0]]);

		if (filterArr.includes('all')) {
			setProductFilter('Todos');
			for (const key in filter) {
				if (Object.hasOwnProperty.call(filter, key) && key === 'product') {
					delete filters[key];
				}
			}
		}
		return filters;
	};

	const handleChangeChannel = (filter) => {
		const filterArr = Object.entries(filter)[0];

		let filters = filtersColumnLineChart;
		setChannelFilter(productTypes[Object.values(filter)[0]]);

		if (filterArr.includes('all')) {
			setChannelFilter('Todos');
			for (const key in filter) {
				if (Object.hasOwnProperty.call(filter, key) && key === 'channel') {
					delete filters[key];
				}
			}
		}
		return filters;
	};

	const handleChangeFiltersCLChart = (filter) => {
		if (!filter) return;
		let filters = filtersColumnLineChart;
		//adicionando novo filtro a lista de filtros pendente
		filters[Object.keys(filter)[0]] = Object.values(filter)[0];
		const filterArr = Object.entries(filter)[0];

		switch (true) {
			case filterArr.includes('channel'):
				filters = handleChangeChannel(filter);
				break;
			case filterArr.includes('product'):
				filters = handleChangeProduct(filter);
				break;
		}

		setFiltersColumnLineChart(filters);
	};

	//UseEffects==========
	useEffect(() => {
		setTimeout(() => refetchNewXFinished(), 100);
	}, [channelFilter, productFilter]);
	useEffect(() => {
		//caso não seja um ano, não será necessário um refetch
		if (!dateFilter.includes('20')) {
			setFixedPeriod(dateFilter);
			return;
		}
		setTimeout(() => refetchNewXFinished(), 100);
	}, [dateFilter]);
	//anim
	useEffect(() => {
		AOS.init({
			startEvent: 'DOMContentLoaded',
			disable: function () {
				var maxWidth = 996;
				return window.innerWidth < maxWidth;
			},
			throttleDelay: 10,
			once: true,
			duration: 700,
			offset: 10,
		});
	});

	// Compute chart data once per render so it can be used both by LazyChart and by event handlers
	const novosResult = applyDateFilters('last7DaysServicesQuantityByDay','last30DaysServicesQuantityByDay','last12MonthsServicesQuantityByMonth','last3YearsServicesQuantityByYear','servicesQuantityByMonthByYear');
	const finalizadosResult = applyDateFilters('last7DaysFinishedServicesQuantityByDay','last30DaysFinishedServicesQuantityByDay','last12MonthsFinishedServicesQuantityByMonth','last3YearsFinishedServicesQuantityByYear','finishedServicesQuantityByMonth');
	const estoqueResult = applyDateFilters('last7DaysServicesStockByDay','last30DaysServicesStockByDay','last12MonthsServicesStockByMonth','last3YearsServicesStockByYear','stockServicesQuantityByMonthByYear');
	const acumuladoResult = applyDateFilters('last7DaysAccumulatedServicesQuantityByDay','last30DaysAccumulatedServicesQuantityByDay','last12MonthsAccumulatedServicesQuantityByMonth','last3YearsAccumulatedServicesQuantityByYear','accumulatedServicesQuantityByMonth');

	// Keep ref current so event handlers always access the latest data
	chartDataRef.current = {
		novos: novosResult.data,
		finalizados: finalizadosResult.data,
		estoque: estoqueResult.data,
		acumulado: acumuladoResult.data,
		categories: novosResult.series,
		dateFilter,
	};

	// Update event handlers every render so they close over fresh state
	chartEventsRef.current = {
		dataPointSelection: (event, chartContext, config) => {
			const { dataPointIndex } = config;
			if (dataPointIndex < 0 || dataPointIndex === undefined) return;
			const d = chartDataRef.current;
			if (!d?.categories?.[dataPointIndex]) return;

			// Toggle off if user clicks the same point again
			if (hoveredInfo?.dataPointIndex === dataPointIndex) {
				setHoveredInfo(null);
				return;
			}

			// Position popup near click, relative to the chart container
			let tooltipX = 20;
			let tooltipY = 20;
			if (containerRef.current && event?.clientX !== undefined) {
				const rect = containerRef.current.getBoundingClientRect();
				tooltipX = event.clientX - rect.left + 16;
				tooltipY = event.clientY - rect.top - 10;
				// Flip left if would go off right edge
				if (tooltipX + 180 > rect.width) tooltipX = event.clientX - rect.left - 196;
				if (tooltipY < 0) tooltipY = 10;
			}

			const catVal = d.categories[dataPointIndex];
			const df = d.dateFilter;
			const dateRange = getDateRange(catVal, df);
			if (!dateRange) return;

			setHoveredInfo({
				dataPointIndex,
				categoryLabel: formatCategoryLabel(catVal, df),
				estoque: d.estoque[dataPointIndex] ?? 0,
				acumulado: d.acumulado[dataPointIndex] ?? 0,
				novos: d.novos[dataPointIndex] ?? 0,
				finalizados: d.finalizados[dataPointIndex] ?? 0,
				dateRange,
				x: tooltipX,
				y: tooltipY,
			});
		},
	};

	return (
		<Col>
			<div className='card'>
				<div className='flex-wrap card-header d-flex justify-content-between'>
					<div className='header-title d-flex align-items-center'>
						<h5 className='mb-0'>Estoque por ano</h5>
						<CustomTooltip
							text={
								<div style={{ textAlign: 'left' }}>
									<p>
										Total de atendimentos gerados comparado com total de atendimentos finalizados
										por período.
									</p>
									<p>* Considera todo o período</p>
								</div>
							}
						/>
					</div>

					<div className='d-flex align-items-center' style={{ zIndex: '9999' }}>
						<Dropdown>
							<b>Produto: </b>
							<Dropdown.Toggle
								as={Button}
								variant='text-gray'
								type='button'
								id='dropdownMenuButtonSM'
							>
								{productFilter}
							</Dropdown.Toggle>
							<Dropdown.Menu>
								<Dropdown.Item onClick={() => handleChangeFiltersCLChart({ product: 'all' })}>
									Todos
								</Dropdown.Item>
								{Object.keys(productTypes).map((productKey) => (
									<Dropdown.Item
										onClick={() => handleChangeFiltersCLChart({ product: productKey })}
									>
										{productTypes[productKey]}
									</Dropdown.Item>
								))}
							</Dropdown.Menu>
						</Dropdown>

						<Dropdown>
							<b>Canal: </b>
							<Dropdown.Toggle
								as={Button}
								variant='text-gray'
								type='button'
								id='dropdownMenuButtonSM'
							>
								{channelFilter}
							</Dropdown.Toggle>
							<Dropdown.Menu>
								<Dropdown.Item onClick={() => handleChangeFiltersCLChart({ channel: 'all' })}>
									Todos
								</Dropdown.Item>
								<Dropdown.Item
									onClick={() => (
										handleChangeFiltersCLChart({ channel: 'os' }), setChannelFilter('OS')
									)}
								>
									OS
								</Dropdown.Item>
								<Dropdown.Item
									onClick={() => (
										handleChangeFiltersCLChart({ channel: 'chat' }), setChannelFilter('Chat')
									)}
								>
									Chat
								</Dropdown.Item>
								<Dropdown.Item
									onClick={() => (
										handleChangeFiltersCLChart({ channel: 'ligacao' }), setChannelFilter('Ligação')
									)}
								>
									Ligação
								</Dropdown.Item>
							</Dropdown.Menu>
						</Dropdown>

						<Dropdown>
							<b>Período: </b>
							<Dropdown.Toggle
								as={Button}
								variant='text-gray'
								type='button'
								id='dropdownMenuButtonSM'
							>
								{dateFilter}
							</Dropdown.Toggle>
							<Dropdown.Menu>
								<Dropdown.Item onClick={() => setDateFilter('Semanal')}>Semanal</Dropdown.Item>
								<Dropdown.Item onClick={() => setDateFilter('Mensal')}>Mensal</Dropdown.Item>
								{/* <Dropdown.Item onClick={() => setDateFilter('Anual')}>
                          Anual
                        </Dropdown.Item> */}
								<Dropdown.Item onClick={() => setDateFilter('Últimos anos')}>
									Últimos anos
								</Dropdown.Item>

								<Dropdown.Divider />

								{newXFinished?.totalYears
									?.sort((a, b) => b - a)
									?.map((year) => (
										<Dropdown.Item onClick={() => setDateFilter(`${year}`)}>{year}</Dropdown.Item>
									))}
							</Dropdown.Menu>
						</Dropdown>
					</div>
				</div>

				<div ref={containerRef} style={{ position: 'relative' }}>
					{hoveredInfo && (
						<div
							style={{
								position: 'absolute',
								left: hoveredInfo.x,
								top: hoveredInfo.y,
								zIndex: 30,
								pointerEvents: 'auto',
								minWidth: 168,
							}}
						>
							<div style={{
								background: '#fff',
								border: '1px solid #e0e0e0',
								borderRadius: 4,
								boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
								fontSize: '0.8rem',
								overflow: 'hidden',
								userSelect: 'none',
							}}>
								<div style={{
									padding: '5px 10px',
									fontWeight: 600,
									borderBottom: '1px solid #f0f0f0',
									background: '#fafafa',
									display: 'flex',
									justifyContent: 'space-between',
									alignItems: 'center',
									gap: 8,
								}}>
									<span>{hoveredInfo.categoryLabel}</span>
									<button
										onClick={() => setHoveredInfo(null)}
										style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#999', fontSize: '0.9rem', lineHeight: 1, padding: '0 2px' }}
									>×</button>
								</div>
								{SERIES_META.map(({ key, label, color }) => {
									const value = hoveredInfo[key === 'new' ? 'novos' : key === 'finished' ? 'finalizados' : key === 'accumulated' ? 'acumulado' : 'estoque'];
									return (
										<div
											key={key}
											onClick={() => {
												setModalConfig({ type: key, ...hoveredInfo.dateRange, periodLabel: hoveredInfo.categoryLabel, channel: filtersColumnLineChart.channel, product: filtersColumnLineChart.product });
												setHoveredInfo(null);
											}}
											style={{
												display: 'flex',
												alignItems: 'center',
												gap: 6,
												padding: '5px 10px',
												cursor: 'pointer',
												borderBottom: '1px solid #f5f5f5',
											}}
											onMouseEnter={e => e.currentTarget.style.background = '#f0f4ff'}
											onMouseLeave={e => e.currentTarget.style.background = ''}
										>
											<span style={{ width: 10, height: 10, borderRadius: 2, background: color, flexShrink: 0 }} />
											<span style={{ flex: 1, color: '#555' }}>{label}</span>
											<strong style={{ color: '#222' }}>{value}</strong>
										</div>
									);
								})}
							</div>
						</div>
					)}

					<div
						className='card-body'
						style={{
							position: 'relative',
							filter: newXFinishedIsFetching ? 'blur(5px)' : 'none',
						}}
					>
						<LazyChart
							debouncedChart={debouncedChart}
							data={{
								monthsAllByMonth: novosResult.data,
								monthsFinishedByMonth: finalizadosResult.data,
								monthsStockByMonth: estoqueResult.data,
								monthsAccumulatedByMonth: acumuladoResult.data,
								categories: novosResult.series,
							}}
							loadings={{ newXFinishedIsFetching, newXFinishedIsLoading }}
							dateFilters={{ dateFilter, fixedPeriod }}
							chartEventsRef={chartEventsRef}
						/>
					</div>
					{newXFinishedIsFetching ? (
						<Spinner variant='primary' style={{ position: 'absolute', left: '50%', top: '50%' }} />
					) : null}
				</div>
			</div>

			<StockOsModal
				show={!!modalConfig}
				onHide={() => setModalConfig(null)}
				type={modalConfig?.type}
				initialDate={modalConfig?.initialDate}
				finalDate={modalConfig?.finalDate}
				channel={modalConfig?.channel}
				product={modalConfig?.product}
				periodLabel={modalConfig?.periodLabel ?? ''}
			/>
		</Col>
	);
});

const LazyChart = ({ debouncedChart, data, loadings, dateFilters, chartEventsRef }) =>
	useMemo(
		() => {
			const chartConfig = columnLineData(
				[
					{ name: 'Estoque', type: 'column', data: data.monthsStockByMonth },
					{ name: 'Acumulado', type: 'column', data: data.monthsAccumulatedByMonth },
					{ name: 'Novos', type: 'line', data: data.monthsAllByMonth },
					{ name: 'Finalizados', type: 'line', data: data.monthsFinishedByMonth },
				],
				data.categories,
				chartTypes[dateFilters.dateFilter]
			);

			// Inject events via ref so handlers are never stale inside this memo
			chartConfig.options.chart.events = {
				dataPointSelection: (e, ctx, cfg) => chartEventsRef.current?.dataPointSelection?.(e, ctx, cfg),
			};

			return (
				<ReactPlaceholder
					type='rect'
					style={{ height: '300px' }}
					ready={!loadings.newXFinishedIsFetching || !loadings.newXFinishedIsLoading}
					showLoadingAnimation={true}
					color='#E0E0E0'
				>
					<Chart
						options={chartConfig.options}
						series={chartConfig.series}
						type='area'
						height='300'
					/>
				</ReactPlaceholder>
			);
		},
		[debouncedChart, dateFilters.fixedPeriod]
	);

export default StockByYear;
