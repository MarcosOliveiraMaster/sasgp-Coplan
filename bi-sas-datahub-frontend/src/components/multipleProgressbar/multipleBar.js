import React, { useEffect } from 'react';
import Progress from '../progress/progress';

/**
 *
 * @param {array} absoluteValues Valores de preenchimento da barra
 * @param {array} ratios Porcentagens de preenchimento da barra
 * @param {array} maxValues Valores maximos de preenchimento da barra
 * @returns Conjunto de barras
 */

const months = [
	'Janeiro',
	'Fevereiro',
	'Março',
	'Abril',
	'Maio',
	'Junho',
	'Julho',
	'Agosto',
	'Setembro',
	'Outubro',
	'Novembro',
	'Dezembro',
];
const MultipleBar = ({ absoluteValues, ratios, maxValues, type }) => {
	const year = new Date().getFullYear();

	return (
		<>
			{absoluteValues.map((value, index) => (
				<div className='d-flex align-items-center'>
					<span style={{ width: '130px' }}>
						{type === 'anual' ? months[index] : ''}/{year.toString().slice(2)}
					</span>
					<Progress
						softcolors='primary'
						color='primary'
						className='shadow-none w-100 '
						value={ratios[index]}
						minvalue={0}
						maxvalue={100}
						ratio={value}
						maxRatio={maxValues[index]}
					/>
				</div>
			))}
		</>
	);
};

export default MultipleBar;
