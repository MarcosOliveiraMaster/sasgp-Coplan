import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../api/api';
//hooks
import { useQuery } from 'react-query';
//components
import Chart from 'react-apexcharts';
import { funnilChart } from '../../utils/charts/funnilChartData';
import { Card } from 'react-bootstrap';
import ChartFilters from '../chartFilters/chartFilters';

export const EmployeesByTypes = () => {
	const [employees, setEmployees] = useState();
	const [filteredEmployees, setFilteredEmployees] = useState();
	const [queryMethods, setQueryMethods] = useState();

	// const { data: employees } = useQuery(['employees'], async () => getEmployees());

	useEffect(() => {
		if (!employees) return;
		console.log(employees);
		const totalEmployees = employees?.employeesQuantity.reduce(
			(acc, sum) => acc + Number(sum.quantity),
			0
		);
		setFilteredEmployees(
			Array.from({ length: 3 }, (_, index) => {
				const employee = employees?.employeesQuantity[index];
				return {
					...employee,
					proportion: Math.round((Number(employee?.quantity) / totalEmployees) * 100),
				};
			})
		);
	}, [employees]);

	return (
		<Card>
			<Card.Header>
				<h5>Atendimentos por nível</h5>

				<ChartFilters
					data={employees}
					setData={setEmployees}
					query={'/employees/quantity/types'}
					period
					setQueryMethods={setQueryMethods}
				/>
			</Card.Header>
			<Card.Body>
				<LazyChart filteredEmployees={filteredEmployees} />
			</Card.Body>
		</Card>
	);
};

const LazyChart = ({ filteredEmployees }) =>
	useMemo(() => {
		console.log(filteredEmployees);
		return (
			filteredEmployees && (
				<Chart
					options={funnilChart(filteredEmployees, ['Dev', 'Suporte', 'Analista']).options}
					series={funnilChart(filteredEmployees, ['Dev', 'Suporte', 'Analista']).series}
					type='bar'
					height='350'
				/>
			)
		);
	}, [filteredEmployees]);
