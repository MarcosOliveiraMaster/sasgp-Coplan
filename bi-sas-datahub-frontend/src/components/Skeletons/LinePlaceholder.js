import React from 'react';
import ReactPlaceholder from 'react-placeholder';

export const LinePlaceholder = ({ children, isLoading }) => {
	return (
		<ReactPlaceholder
			type='text'
			rows={1}
			ready={!isLoading}
			showLoadingAnimation={true}
			color='#E0E0E0'
		>
			{children}
		</ReactPlaceholder>
	);
};
