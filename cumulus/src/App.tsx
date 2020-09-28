import React from 'react';
import { Route, RouteComponentProps, withRouter } from 'react-router-dom';
import RouteDeclarations from './routes/RouteDeclarations';
import './css/App.css';
import 'antd/dist/antd.css';

const App: React.FC<RouteComponentProps<any>> = () => {
    return (
        <div className="App">
            <Route>
                <RouteDeclarations />
            </Route>
        </div>
    );
};

export default withRouter(App);
