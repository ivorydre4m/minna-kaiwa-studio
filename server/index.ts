import app from './app';

const PORT = Number(process.env.PORT) || 3001;

app.listen(PORT, () => {
  console.log(`MinnaKaiwa Studio server berjalan di http://localhost:${PORT}`);
});
