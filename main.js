require('dotenv').config();

const express = require('express');
const app = express();

const PORT = 7171;

const apiRoutes = require('./routes/api.routes');

app.use(express.json());

app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Em construção'
    });
});

app.use('/api', apiRoutes);

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor ativo: http://0.0.0.0:${PORT}`);
});