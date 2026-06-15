export const funnilChart = (data, series) => {
	const funnilChart = {
		options: {
			plotOptions: {
				bar: {
					borderRadius: 0,
					horizontal: true,
					distributed: true,
					barHeight: '80%',
					isFunnel: true,
				},
			},
			colors: ['#7EB02C', '#58AFFF', '#1F3893', '#8D95EB'],
			dataLabels: {
				enabled: true,
				formatter: function (val, opt) {
					return opt.w.globals.labels[opt.dataPointIndex];
				},
				dropShadow: {
					enabled: false,
				},
			},
			noData: {
				text: 'Nenhum dado encontrado!',
				align: 'center',
				verticalAlign: 'middle',
				offsetX: 0,
				offsetY: 0,
				style: {
					color: undefined,
					fontSize: '16px',
					fontFamily: undefined,
				},
			},
			xaxis: {
				categories: series,
			},
			legend: {
				show: false,
			},
			tooltip: {
				y: {
					formatter: (val, { series, index, dataPointIndex }) => {
						return val + '% | ' + data[dataPointIndex] + ' Atendimentos';
					},
				},
			},
		},

		series: [
			{
				name: 'Proporção',
				data: data?.map((data) => data?.proportion) ?? [0, 0, 0],
			},
		],
	};

	return funnilChart;
};
