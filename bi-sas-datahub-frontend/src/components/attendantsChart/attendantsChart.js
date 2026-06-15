import React, { memo, useMemo } from 'react';
//components
import Chart from 'react-apexcharts';
import columnChartData from '../../utils/charts/columnChartData';
import { Spinner } from 'react-bootstrap';

export const AttendantsChart = ({ list }) => (
	<>
		{list ? (
			<Chart
				options={
					columnChartData(
						list,
						'name',
						true
						// setShowAttendantDetails
					).options
				}
				series={
					columnChartData(
						list,
						'name',
						true
						// setShowAttendantDetails
					).series
				}
				type='bar'
				height='1600'
			/>
		) : (
			<Spinner />
		)}
	</>
);
