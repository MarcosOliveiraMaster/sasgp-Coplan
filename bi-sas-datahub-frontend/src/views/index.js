import React, { useState, useEffect, Fragment } from 'react';
// Import selectors & action from setting store
import * as SettingSelector from '../store/setting/selectors';

// Redux Selector / Action
import { useSelector } from 'react-redux';

const Index = () => {
	const appName = useSelector(SettingSelector.app_name);

	return <Fragment></Fragment>;
};

export default Index;
