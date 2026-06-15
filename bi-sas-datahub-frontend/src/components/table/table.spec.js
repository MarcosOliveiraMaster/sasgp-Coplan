import { render, screen } from '@testing-library/react';
import { ArrowExpansion } from './arrowExpansion';
import { Skeleton } from './skeleton';

describe('Arrow animation', () => {
	it('Should render with active false', () => {
		render(<ArrowExpansion active={false} />);
		const arrow = screen.getByTestId('arrow');
		expect(arrow).toHaveStyle('transform: rotateZ(0deg)');
	});

	it('Should render with active true', () => {
		render(<ArrowExpansion active={true} />);
		const arrow = screen.getByTestId('arrow');
		expect(arrow).toHaveStyle('transform: rotateZ(180deg)');
	});
});

describe('Skeleton visible', () => {
	it('Should render skeleton loading', () => {
		render(<Skeleton fieldQuantity={2} isActive={true} />);
		const skelet = screen.getByTestId('skeleton-table');
		expect(skelet).toBeInTheDocument();
	});
	it('Should render skeleton loading', () => {
		render(<Skeleton fieldQuantity={2} isActive={false} />);
		const skelet = screen.queryByTestId('skeleton-table');
		expect(skelet).not.toBeInTheDocument();
	});
});

// describe('no data', () => {
// 	it('Caso não exista dados', () => {
// 		render(<TableR isLoading={true} />);
// 		const table = screen.queryByTestId('no-data-table-unit');

// 		expect(table).toBeInTheDocument();
// 	});
// });
