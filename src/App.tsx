import api from './api/axios';
import { useEffect } from 'react';

function App() {
    useEffect(() => {
        api.post('/api/auth/login', {
            username: 'keshara@gmail.com',
            password: 'k123'
        }).then(res => console.log(res.data))
          .catch(err => console.log(err));
    }, []);

    return <div>Testing...</div>;
}

export default App
