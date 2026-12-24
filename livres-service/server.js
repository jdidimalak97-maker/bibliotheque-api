//server.js - point d'entree de l'API livres (monolithe)
//Il cree le serveur Express
//Branche les routes des livres
//Demarre l'ecoute sur le port 3000

//require: on importe la librairie Express, installe avec npm
const express = require('express');
//app: notre application Express (le serveur)
const app = express();
// PORT : le port d'ecoute du serveur
const PORT = 3000

//express.json() lit le JSON envoye par le client (POST / PUT)
app.use(express.json());

//On importe les routes des livres, definies dans routes/livres.js
const livresRoutes = require('./routes/livres');
//Toutes les routes des livres
app.use('/livres', livresRoutes);

//Route de test : prouve que le test repond
//  app.get('/', (req,res) => {
//     res.send('API OK')
//  });

//on demarre le serveur
app.listen(PORT, () => {
    console.log(`Serveur demarre : http://localhost:${PORT} `)
});