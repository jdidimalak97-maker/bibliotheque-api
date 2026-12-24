// server.js — point d'entrée de adhérents-service.
// Microservice autonome, port 4003 : il gère seulement les adhérents, crée le serveur Express, branche les routes des adhérents,et démarre l'écoute sur le port 4003.

const express = require('express')
const app = express();
const PORT = 4003

// express.json() lit le JSON envoyé par le client
app.use(express.json());

// On importe les routes des adhérents, définies dans routes/adherents.js.
const adherentsRoutes = require('./routes/adherents');
app.use('/adherents', adherentsRoutes);

app.get('/', (req, res) => {
  res.send('API OK');
});

app.use((req, res) => {
  res.status(404).json({ erreur: 'Route introuvable' });
});

app.use((err, req, res, next) => {
  // console.error : on affiche l'erreur dans le terminal, pour déboguer.
  console.error(err.message);
  // err.status : le code de l'erreur (400 pour un JSON invalide), sinon 500.
  const statut = err.status || 500;
  const message = statut === 400 ? 'JSON invalide' : 'Erreur serveur';
  res.status(statut).json({ erreur: message });
});

// On démarre le serveur : il écoute les appels sur le port 4003.
app.listen(PORT, () => {
  console.log(`Serveur démarré : http://localhost:${PORT}`);
});