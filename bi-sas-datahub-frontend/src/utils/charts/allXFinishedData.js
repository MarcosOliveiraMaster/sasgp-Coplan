import React, { useEffect } from 'react';

//series: lista com objetos cada um contendo legenda e os dados
const allXFinished = (series, categories) => {
	const getVariableColor = () => {
		let prefix = getComputedStyle(document.body).getPropertyValue('--prefix') || 'bs-';
		if (prefix) {
			prefix = prefix.trim();
		}
		const color1 = getComputedStyle(document.body).getPropertyValue(`--${prefix}primary`);
		const color2 = getComputedStyle(document.body).getPropertyValue(`--${prefix}info`);
		const color3 = getComputedStyle(document.body).getPropertyValue(`--${prefix}primary-tint-20`);
		const color4 = getComputedStyle(document.body).getPropertyValue(`--${prefix}warning`);
		return {
			primary: color1.trim(),
			info: color2.trim(),
			warning: color4.trim(),
			primary_light: color3.trim(),
		};
	};
	const variableColors = getVariableColor();

	const colors = [variableColors.primary, variableColors.info];
	useEffect(() => {
		return () => colors;
	});

	const allXFinished = {
		options: {
			chart: {
				type: 'area',

				fontFamily:
					'"Inter", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"',

				sparkline: {
					enabled: false,
				},
				toolbar: {
					show: true,
					offsetX: 0,
					offsetY: 0,
					tools: {
						selection: true,
						zoom: true,
						zoomin: true,
						zoomout: true,
						download: false,
						pan: false,
						reset: true | '<img src="/static/icons/reset.png" width="20">',
					},

					autoSelected: 'zoom',
				},
			},
			colors: colors,
			dataLabels: {
				enabled: false,
			},
			stroke: {
				curve: 'smooth',
				width: 3,
			},
			yaxis: {
				title: {
					text: '',
				},
				labels: {
					minWidth: 19,
					maxWidth: 30,
					style: {
						colors: '#8A92A6',
					},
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
			legend: {
				show: true,
				position: 'top',
			},
			xaxis: {
				tickAmount: 7,
				labels: {
					minHeight: 22,
					maxHeight: 22,
					show: true,
					rotate: 0,
					style: {
						colors: '#8A92A6',
					},
				},
				lines: {
					show: false, //or just here to disable only x axis grids
				},
				categories: categoriesLabels(categories),
			},
			grid: {
				show: true,
			},
			fill: {
				type: 'gradient',
				gradient: {
					shade: 'dark',
					type: 'vertical',
					shadeIntensity: 0,
					gradientToColors: undefined, // optional, if not defined - uses the shades of same color in series
					inverseColors: true,
					opacityFrom: 0.4,
					opacityTo: 0.1,
					stops: [0, 50, 80],
					colors: colors,
				},
			},
		},
		series: series,
	};

	return allXFinished;
};

const categoriesLabels = (categories) => {
	let cat = categories;

	if (categories.length < 12 && categories.length > 6) {
		const diasAbreviados = categories.map((data) => {
			const dataObj = new Date(data);
			const diasDaSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
			const nomeDiaAbreviado = diasDaSemana[dataObj.getDay() === 6 ? 0 : dataObj.getDay() + 1];
			return nomeDiaAbreviado;
		});
		cat = diasAbreviados;
	}
	if (categories.length > 12) {
		const newDates = categories.map((date) => {
			const [ano, mes, dia] = date.split('-');
			// return `${dia}/${mes}`;
			return `${dia}/${mes}`;
		});
		cat = newDates;
	}

	return cat;
};
export default allXFinished;

// series: [
// 	{
// 		name: 'Novos',
// 		data: monthsAllByMonth,
// 	},
// 	{
// 		name: 'Finalizados',
// 		data: monthsFinishedByMonth,
// 	},
// ],
