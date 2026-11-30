// API de exemplo — Programação para Internet II (Docker e Kubernetes)
const express = require('express');
const os = require('os');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;
const VERSAO = process.env.VERSAO || '1.0';

// O banco é opcional: só conecta se DB_HOST estiver definido
const pool = process.env.DB_HOST
  ? new Pool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASS,
      database: process.env.DB_NAME || 'postgres',
    })
  : null;

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// "host" mostra o nome do contêiner/Pod que respondeu
app.get('/api/mensagem', (req, res) => {
  res.json({ mensagem: 'Olá do contêiner!', versao: VERSAO, host: os.hostname() });
});

app.get('/api/banco', async (req, res) => {
  if (!pool) return res.status(503).json({ erro: 'Banco não configurado (DB_HOST ausente)' });
  try {
    const r = await pool.query('SELECT NOW() AS agora');
    res.json({ banco: 'conectado', agora: r.rows[0].agora, host: os.hostname() });
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
});

const server = app.listen(PORT, () => console.log(`API v${VERSAO} ouvindo na porta ${PORT}`));

// Encerramento gracioso quando o Docker/Kubernetes pedir para parar
process.on('SIGTERM', () => server.close(() => process.exit(0)));
